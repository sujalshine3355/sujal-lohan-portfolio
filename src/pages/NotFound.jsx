import {Link} from "react-router-dom";
import Crumb from "./Crumb.jsx";

export default function NotFound() {
  return (
    <article className="page">
      <Crumb />
      <h1 className="display">
        <span className="line">
          Lost the <em>page</em>.
        </span>
      </h1>
      <p className="lead">
        This page doesn't exist. Try the <Link className="text-link" to="/work">work</Link> or head{" "}
        <Link className="text-link" to="/">home</Link>.
      </p>
    </article>
  );
}
