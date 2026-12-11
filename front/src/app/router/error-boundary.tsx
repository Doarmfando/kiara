// Atrapa errores inesperados de render y muestra la pantalla de error con reintentar.
import { Component, type ErrorInfo, type ReactNode } from 'react'
import { ErrorScreen } from './system-screens'

type Props = { children: ReactNode }
type State = { hasError: boolean }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return <ErrorScreen onRetry={() => window.location.reload()} />
    }
    return this.props.children
  }
}
