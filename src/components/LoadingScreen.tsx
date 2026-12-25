import { Skeleton } from "./ui/skeleton";

const LoadingScreen = () => (
  <div role="status" className="relative h-[100dvh]">
    <Skeleton className="h-full rounded-none" />
    <div className="absolute right-5 top-5 h-[38px] w-28 rounded border bg-white" />
    <p className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-muted-foreground">
      Loading places...
    </p>
  </div>
);

export default LoadingScreen;
