export function ProgressBar({ progress, size = "md" }: { progress: number; size?: "sm" | "md" | "lg" }) {
  const percent = Math.round(progress * 100);
  const height = size === "sm" ? "h-1.5" : size === "lg" ? "h-4" : "h-2.5";

  return (
    <div className="w-full">
      <div className={`w-full overflow-hidden rounded-full bg-gray-200 ${height}`}>
        <div
          className="h-full rounded-full bg-blue-600 transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-1 text-right text-xs font-medium text-gray-600">{percent}%</p>
    </div>
  );
}
