import {Link, useLocation} from "react-router-dom";

// "~/work/aurelle-website" breadcrumb, mono with accent slashes.
export default function Crumb() {
  const {pathname} = useLocation();
  const parts = pathname.split("/").filter(Boolean);
  return (
    <nav className="crumb mono-label" aria-label="Breadcrumb">
      <Link to="/">~</Link>
      <span className="accent">/</span>
      {parts.map((p, i) => {
        const href = "/" + parts.slice(0, i + 1).join("/");
        const last = i === parts.length - 1;
        return (
          <span key={href}>
            {last ? <span aria-current="page">{p}</span> : <Link to={href}>{p}</Link>}
            {!last && <span className="accent">/</span>}
          </span>
        );
      })}
    </nav>
  );
}
