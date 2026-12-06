import Link from "next/link";

export default function NotFound() {
  return (
    <section className="board">
      <div className="container">
        <h1 style={{ textTransform: "uppercase" }}>This page is not in the directory</h1>
        <p className="board-lede" style={{ marginTop: 16 }}>
          The listing may have been removed, or the address is wrong.
        </p>
        <p style={{ marginTop: 26 }}>
          <Link className="btn btn-board" href="/#results">Browse all listings</Link>
        </p>
      </div>
      <div className="route-stripe" aria-hidden="true" />
    </section>
  );
}
