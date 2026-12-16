import { Component, type ReactNode } from 'react'

/* If one demo breaks, the rest of the page stays up. */
export class Safe extends Component<{ children: ReactNode; message?: string }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  render() {
    if (!this.state.broken) return this.props.children
    return this.props.message ? <p className="broken" role="status">{this.props.message}</p> : null
  }
}
