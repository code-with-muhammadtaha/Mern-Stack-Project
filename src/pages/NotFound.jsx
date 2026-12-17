import { Link } from "react-router-dom";
import { Wordmark, linkCls } from "../components/Bits";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <Wordmark />
        <p className="mt-10 font-mono text-sm text-muted">404</p>
        <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight">Page not found</h1>
        <p className="mt-3 text-muted">That page doesn't exist or has moved.</p>
        <Link to="/" className={`${linkCls} mt-6 inline-block text-sm`}>Back to home</Link>
      </div>
    </div>
  );
}
