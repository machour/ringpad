package tn.pocket.remote

import java.io.*
import java.net.*
import java.security.*
import java.security.cert.X509Certificate
import java.security.interfaces.RSAPublicKey
import javax.net.ssl.*
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties.*
import android.util.Base64

// Remote v2 uses length-prefixed protobuf frames. Only scalar and byte fields
// are needed here. Nested messages are encoded as byte fields.
private fun number(value: Int): ByteArray {
    val out = ByteArrayOutputStream()
    var n = value
    while (n >= 128) { out.write(n or 128); n = n ushr 7 }
    out.write(n)
    return out.toByteArray()
}
private fun InputStream.number(): Int {
    var n = 0
    for (shift in 0..28 step 7) {
        val b = read()
        if (b < 0) throw EOFException()
        if (shift == 28 && b > 7) throw IOException()
        n = n or ((b and 127) shl shift)
        if (b < 128) return n
    }
    throw IOException()
}
private fun field(id: Int, n: Int) = number(id*8) + number(n)
private fun field(id: Int, bytes: ByteArray) = number(id*8+2) + number(bytes.size) + bytes
private fun field(id: Int, s: String) = field(id, s.toByteArray())
private fun InputStream.block(): ByteArray {
    val size = number()
    require(size in 0..1048576)
    return ByteArray(size).also { DataInputStream(this).readFully(it) }
}
private fun ByteArray.fields(): Map<Int,Any> {
    val input = inputStream()
    val result = mutableMapOf<Int,Any>()
    while (input.available() > 0) {
        val tag = input.number()
        result[tag shr 3] = when (tag and 7) {
            0 -> input.number()
            2 -> input.block()
            else -> throw IOException()
        }
    }
    return result
}
private fun PublicKey.pin() = Base64.encodeToString(
    MessageDigest.getInstance("SHA-256").digest(encoded), Base64.NO_WRAP)

private const val alias = "pocket-tv-tls-v2"
private fun identity(): KeyStore {
    val store = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
    if (!store.containsAlias(alias)) {
        KeyPairGenerator.getInstance("RSA","AndroidKeyStore").apply {
            initialize(KeyGenParameterSpec.Builder(alias, PURPOSE_SIGN or PURPOSE_VERIFY)
                // Conscrypt prepares the TLS signature input before invoking Android Keystore.
                .setEncryptionPaddings(ENCRYPTION_PADDING_NONE)
                .setKeySize(2048).setDigests(DIGEST_NONE,DIGEST_SHA256,DIGEST_SHA384,DIGEST_SHA512)
                .setSignaturePaddings(SIGNATURE_PADDING_RSA_PKCS1,SIGNATURE_PADDING_RSA_PSS)
                .build())
            generateKeyPair()
        }
    }
    return store
}

class Protocol : Closeable {
    private val tcp = Socket()
    private lateinit var tls: SSLSocket
    private lateinit var local: PublicKey
    override fun close() = tcp.close()
    fun connect(host: String, pin: String?) {
        val store = identity()
        local = store.getCertificate(alias).publicKey
        val keys = object : X509ExtendedKeyManager() {
            override fun chooseClientAlias(t: Array<String>?, i: Array<Principal>?, s: Socket?) = alias
            override fun chooseServerAlias(t: String?, i: Array<Principal>?, s: Socket?) = null
            override fun getClientAliases(t: String?, i: Array<Principal>?) = arrayOf(alias)
            override fun getServerAliases(t: String?, i: Array<Principal>?) = null
            override fun getPrivateKey(a: String) = store.getKey(alias,null) as PrivateKey
            override fun getCertificateChain(a: String) = arrayOf(store.getCertificate(alias) as X509Certificate)
        }
        // First contact is authenticated by the TV code. Subsequent sessions
        // must match the public key saved after successful pairing.
        val trust = object : X509TrustManager {
            override fun getAcceptedIssuers() = emptyArray<X509Certificate>()
            override fun checkClientTrusted(c: Array<X509Certificate>, a: String) { throw java.security.cert.CertificateException() }
            override fun checkServerTrusted(c: Array<X509Certificate>, a: String) {
                if (pin != null && pin != c.first().publicKey.pin()) throw java.security.cert.CertificateException()
            }
        }
        val context = SSLContext.getInstance("TLS").apply { init(arrayOf(keys),arrayOf(trust),null) }
        val port = if (pin == null) 6467 else 6466
        tcp.connect(InetSocketAddress(host,port),4500)
        tcp.tcpNoDelay = true
        tls = context.socketFactory.createSocket(tcp,host,port,true) as SSLSocket
        tls.soTimeout = 18000
        tls.startHandshake()
    }
    @Synchronized private fun write(data: ByteArray) {
        tls.outputStream.apply { write(number(data.size) + data); flush() }
    }
    private fun exchange(id: Int, body: ByteArray, ack: Int) {
        write(field(1,2)+field(2,200)+field(id,body))
        val reply = tls.inputStream.block().fields()
        require(reply[2] == 200 && reply.containsKey(ack))
    }
    fun begin() {
        exchange(10,field(1,"atvremote")+field(2,"Pocket TV"),11)
        val format = field(1,field(1,3)+field(2,6))
        exchange(20,format+field(3,1),20)
        exchange(30,format+field(2,1),31)
    }
    fun confirm(code: String): String {
        require(code.matches(Regex("[0-9a-fA-F]{6}")))
        val peer = tls.session.peerCertificates.first().publicKey
        val digest = MessageDigest.getInstance("SHA-256")
        for (key in listOf(local,peer)) {
            val rsa = key as RSAPublicKey
            for (v in listOf(rsa.modulus,rsa.publicExponent)) {
                val bytes = v.toByteArray()
                val start = if (bytes.first().toInt()==0) 1 else 0
                digest.update(bytes,start,bytes.size-start)
            }
        }
        val digits = code.chunked(2).map { it.toInt(16).toByte() }
        val secret = digest.digest(byteArrayOf(digits[1],digits[2]))
        require(secret.first() == digits[0])
        exchange(40,field(1,secret),41)
        return peer.pin()
    }
    fun key(code: Int) = write(field(10,field(1,code)+field(2,3)))
    fun launch(uri: String) = write(field(90,field(1,uri)))
    fun listen(ready: () -> Unit) {
        var features = 1 or 2 or 32 or 64 or 512
        while (true) {
            val frame = tls.inputStream.block().fields()
            when {
                1 in frame -> {
                    features = features and ((frame[1] as ByteArray).fields()[1] as Int)
                    val info = field(3,1)+field(4,"1")+field(5,"atvremote")+field(6,"1.0.0")
                    write(field(1,field(1,features)+field(2,info)))
                }
                2 in frame -> { write(field(2,field(1,features))); ready() }
                8 in frame -> write(field(9,field(1,(frame[8] as ByteArray).fields()[1] as? Int ?: 0)))
                40 in frame -> ready()
            }
        }
    }
}
