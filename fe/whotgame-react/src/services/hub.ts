import { HubConnectionBuilder, LogLevel, HttpTransportType } from '@microsoft/signalr'
import { getToken } from '@/services/auth'

class HubClient {
  private connection: any = null
  private callbacks: Map<string, (...args: any[]) => void> = new Map()

  async connect() {
    if (this.connection?.state === 'Connected') return this.connection

    const token = getToken()
    this.connection = new HubConnectionBuilder()
      .withUrl(`${import.meta.env.VITE_API_BASE_URL || 'https://localhost:7219'}/gameHub`, {
        accessTokenFactory: () => token || '',
        skipNegotiation: true,
        transport: HttpTransportType.WebSockets,
      })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Information)
      .build()

    await this.connection.start()
    return this.connection
  }

  on(event: string, callback: (...args: any[]) => void) {
    this.connection?.on(event, callback)
    this.callbacks.set(event, callback)
  }

  off(event: string) {
    const cb = this.callbacks.get(event)
    if (cb) this.connection?.off(event, cb)
    this.callbacks.delete(event)
  }

  async invoke(method: string, ...args: any[]) {
    return this.connection?.invoke(method, ...args)
  }

  async stop() {
    if (this.connection) {
      await this.connection.stop()
      this.connection = null
      this.callbacks.clear()
    }
  }

  get isConnected() {
    return this.connection?.state === 'Connected'
  }
}

export const hubClient = new HubClient()
