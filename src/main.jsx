import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Thaiyal UI Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#FFE600]">
          <div className="brutal-card bg-white p-8 max-w-lg w-full text-black">
            <h1 className="text-2xl font-black uppercase text-[#FF5757] mb-2">
              ⚠️ Something Went Wrong
            </h1>
            <p className="font-bold text-xs text-stone-700 mb-4">
              {this.state.error?.message || "An unexpected error occurred while rendering Thaiyal."}
            </p>
            <button
              onClick={() => { localStorage.clear(); window.location.reload(); }}
              className="brutal-btn bg-black text-white px-4 py-2 text-xs"
            >
              Reset Data & Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
