package tn.pocket.remote

import android.net.nsd.*
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.concurrent.Executors

class RemoteModule : Module() {
    private val input = Executors.newSingleThreadExecutor()
    private val output = Executors.newSingleThreadExecutor()
    private val context get() = requireNotNull(appContext.reactContext)
    private val prefs get() = context.getSharedPreferences("devices",0)
    @Volatile private var current: Protocol? = null
    @Volatile private var discovery: NsdManager.DiscoveryListener? = null
    private var manager: NsdManager? = null
    private fun stopScan() {
        discovery?.let { runCatching { manager?.stopServiceDiscovery(it) } }
        discovery = null
    }
    @Suppress("DEPRECATION")
    private fun scan() {
        stopScan()
        val nsd = context.getSystemService(NsdManager::class.java)
        manager = nsd
        val listener = object : NsdManager.DiscoveryListener {
            override fun onDiscoveryStarted(type: String) {}
            override fun onDiscoveryStopped(type: String) {}
            override fun onStartDiscoveryFailed(type: String, error: Int) {}
            override fun onStopDiscoveryFailed(type: String, error: Int) {}
            override fun onServiceLost(info: NsdServiceInfo) {}
            override fun onServiceFound(info: NsdServiceInfo) {
                val owner = this
                nsd.resolveService(info, object : NsdManager.ResolveListener {
                    override fun onResolveFailed(service: NsdServiceInfo, error: Int) {}
                    override fun onServiceResolved(service: NsdServiceInfo) {
                        if (discovery === owner) sendEvent("device",mapOf("host" to service.host.hostAddress,"name" to service.serviceName))
                    }
                })
            }
        }
        discovery = listener
        nsd.discoverServices("_androidtvremote2._tcp.",NsdManager.PROTOCOL_DNS_SD,listener)
    }
    private fun disconnect() {
        val old = current
        current = null
        old?.close()
    }
    private fun open(host: String, pair: Boolean) {
        disconnect()
        val session = Protocol()
        current = session
        input.execute {
            try {
                val pin = if (pair) null else requireNotNull(prefs.getString(host,null))
                session.connect(host,pin)
                if (pair) {
                    session.begin()
                    if (current === session) sendEvent("state",mapOf("value" to "code"))
                } else session.listen {
                    if (current === session) sendEvent("state",mapOf("value" to "ready"))
                }
            } catch (e: Exception) {
                session.close()
                if (current === session) {
                    android.util.Log.w("PocketRemote", "TV connection failed", e)
                    val state = when(e) {
                        is javax.net.ssl.SSLException, is java.security.GeneralSecurityException -> "tls"
                        is java.net.ConnectException, is java.net.NoRouteToHostException, is java.net.SocketTimeoutException -> "error"
                        else -> "disconnected"
                    }
                    sendEvent("state",mapOf("value" to state))
                }
            }
        }
    }
    override fun definition() = ModuleDefinition {
        Name("PocketRemote")
        Events("device","state")
        Function("scan") { scan() }
        Function("stopScan") { stopScan() }
        Function("last") { prefs.getString("last",null) }
        Function("open") { host: String, force: Boolean ->
            prefs.edit().putString("target",host).apply()
            open(host,force || !prefs.contains(host))
        }
        Function("confirm") { code: String ->
            val session = current
            val host = prefs.getString("target",null)
            if (session != null && host != null) input.execute {
                try {
                    val pin = session.confirm(code)
                    if (current === session) {
                        prefs.edit().putString(host,pin).putString("last",host).apply()
                        open(host,false)
                    }
                } catch (_: Exception) {
                    session.close()
                    if (current === session) sendEvent("state",mapOf("value" to "invalid"))
                }
            }
        }
        Function("send") { command: String ->
            current?.let { session -> output.execute {
                try {
                    if (command.startsWith("https://")) session.launch(command)
                    else session.key(command.toInt())
                } catch (_: Exception) { session.close() }
            } }
        }
        Function("close") { disconnect(); stopScan() }
        OnDestroy { disconnect(); stopScan(); input.shutdownNow(); output.shutdownNow() }
    }
}
