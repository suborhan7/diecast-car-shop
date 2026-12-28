export default function Loading() {
  return (
    <div className="container page" aria-busy="true" aria-label="Loading this car">
      <div className="skel skel-line" style={{ width: 180 }} />
      <div className="pdp">
        <div className="skel skel-photo" />
        <div>
          <div className="skel skel-line" style={{ width: "60%" }} />
          <div className="skel skel-line skel-h1" />
          <div className="skel skel-line" style={{ width: "30%", height: 28 }} />
          <div className="skel skel-btn" style={{ height: 52, marginTop: 20 }} />
        </div>
      </div>
    </div>
  );
}
