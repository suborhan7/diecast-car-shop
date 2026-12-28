import { SkeletonGrid } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div className="container page" aria-busy="true" aria-label="Loading the shop">
      <h1>Shop</h1>
      <div className="skel skel-search" />
      <SkeletonGrid n={6} />
    </div>
  );
}
