import { Component, type ReactNode } from 'react'

/* If one demo breaks, the rest of the page stays up. The sky and the ride can go missing without a message. */
export class Safe extends Component<{ children: ReactNode; quiet?: boolean }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  render() {
    if (!this.state.broken) return this.props.children
    return this.props.quiet ? null : <p className="broken" role="status">This demo stopped working. The rest of the page still does.</p>
  }
}
