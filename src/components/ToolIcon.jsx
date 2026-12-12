import {siFigma, siBlender, siFramer} from "simple-icons";
import {Sparkle} from "./Icons.jsx";

// Brand marks from simple-icons where available. Adobe apps are not in
// simple-icons, so they use the familiar two-letter app tiles.
const MARKS = {
  figma: {icon: siFigma, bg: "#1e1e1e", fg: "#f24e1e"},
  blender: {icon: siBlender, bg: "#1f2a38", fg: "#e87d0d"},
  framer: {icon: siFramer, bg: "#0a0a0a", fg: "#ffffff"}
};
const TILES = {
  photoshop: {letters: "Ps", bg: "#001e36", fg: "#31a8ff"},
  illustrator: {letters: "Ai", bg: "#330000", fg: "#ff9a00"},
  premiere: {letters: "Pr", bg: "#00005b", fg: "#9999ff"},
  aftereffects: {letters: "Ae", bg: "#00005b", fg: "#d291ff"}
};

export default function ToolIcon({id, size = 44}) {
  const style = {width: size, height: size, borderRadius: Math.round(size * 0.26)};
  const mark = MARKS[id];
  if (mark) {
    return (
      <span className="tool-icon" style={{...style, background: mark.bg}} aria-hidden="true">
        <svg viewBox="0 0 24 24" width={size * 0.5} height={size * 0.5} fill={mark.fg}>
          <path d={mark.icon.path} />
        </svg>
      </span>
    );
  }
  const tile = TILES[id];
  if (tile) {
    return (
      <span
        className="tool-icon tool-icon--tile"
        style={{...style, background: tile.bg, color: tile.fg, boxShadow: `inset 0 0 0 ${Math.max(1.5, size / 22)}px ${tile.fg}`, fontSize: size * 0.4}}
        aria-hidden="true"
      >
        {tile.letters}
      </span>
    );
  }
  // AI video tools: the monogram sparkle on an accent gradient.
  return (
    <span className="tool-icon tool-icon--ai" style={style} aria-hidden="true">
      <Sparkle size={size * 0.46} />
    </span>
  );
}
