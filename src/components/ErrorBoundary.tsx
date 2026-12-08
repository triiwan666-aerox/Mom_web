import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('MonCheri render error:', error, info);
  }

  handleResetAndReload = () => {
    try {
      localStorage.removeItem('moncheri_products_v1');
      localStorage.removeItem('moncheri_orders_v1');
      localStorage.removeItem('moncheri_settings_v1');
      localStorage.removeItem('moncheri_cart_v1');
      localStorage.removeItem('moncheri_theme_v1');
    } catch {
      // ignore
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            backgroundColor: '#FAF8F4',
            color: '#1A1410',
            fontFamily: 'sans-serif',
          }}
        >
          <div
            style={{
              maxWidth: '420px',
              width: '100%',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5DDD0',
              borderRadius: '12px',
              padding: '28px',
              textAlign: 'center',
            }}
          >
            <h1 style={{ fontSize: '22px', fontWeight: 600, marginBottom: '8px' }}>
              MonCheri
            </h1>
            <p style={{ fontSize: '14px', color: '#584C42', marginBottom: '20px', lineHeight: 1.6 }}>
              Terjadi kendala saat memuat data halaman. Klik tombol di bawah untuk memulihkan tampilan secara otomatis.
            </p>
            <button
              type="button"
              onClick={this.handleResetAndReload}
              style={{
                backgroundColor: '#7A3E1E',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '8px',
                padding: '12px 20px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Pulihkan &amp; Muat Ulang
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
