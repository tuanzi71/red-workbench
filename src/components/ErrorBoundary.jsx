import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('App error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 40, textAlign: 'center', color: '#8A7575' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🌸</div>
          <p style={{ fontSize: 16, marginBottom: 8 }}>页面出了点小问题</p>
          <p style={{ fontSize: 13, color: '#B0A0A0', marginBottom: 20 }}>
            {this.state.error?.message || '未知错误'}
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null })
              window.location.reload()
            }}
            style={{
              padding: '10px 24px',
              borderRadius: 14,
              border: 'none',
              background: 'linear-gradient(135deg, #E88C9A, #C45A6E)',
              color: '#FFF',
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            重新加载
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
