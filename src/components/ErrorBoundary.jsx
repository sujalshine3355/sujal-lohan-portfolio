import {Component} from "react";

// Keeps one broken page from blanking the whole site.
export default class ErrorBoundary extends Component {
  state = {error: null};

  static getDerivedStateFromError(error) {
    return {error};
  }

  componentDidCatch(error, info) {
    console.error("Page crashed:", error, info?.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <article className="page notfound">
        <p className="mono-label">Something broke</p>
        <h1 className="display">This page hit a snag.</h1>
        <p className="lead">Sorry about that. The rest of the site still works.</p>
        <p>
          <a className="btn btn--primary" href="/">
            Back to the home page
          </a>
        </p>
      </article>
    );
  }
}
