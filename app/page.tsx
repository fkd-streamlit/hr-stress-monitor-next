import HrWebcamMonitor from "./ui/HrWebcamMonitor";

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-3xl font-bold">❤️ HR Stress Monitor (Webcam)</h1>
      <p className="text-sm text-gray-500 mt-1">
        ※ 医療用途ではありません（research prototype）
      </p>
      <div className="mt-6">
        <HrWebcamMonitor />
      </div>
    </main>
  );
}
