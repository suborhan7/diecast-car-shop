/** Grey placeholder cards shown while a page loads. */
export function SkeletonGrid({ n = 6 }: { n?: number }) {
  return (
    <div className="grid" aria-hidden="true">
      {Array.from({ length: n }, (_, k) => (
        <div key={k} className="card skel-card">
          <div className="skel skel-media" />
          <div className="card-body">
            <div className="skel skel-line" style={{ width: "55%" }} />
            <div className="skel skel-line skel-title" />
            <div className="skel skel-line" style={{ width: "35%" }} />
            <div className="skel skel-btn" />
          </div>
        </div>
      ))}
    </div>
  );
}
