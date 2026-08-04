import { CameraSection } from '../components/CameraSection';
import { FloorPlan } from '../components/FloorPlan';

export default function OperationsDashboard() {
  return (
    <div className="flex h-full flex-col gap-5">
      <div className="w-full min-w-0">
        <FloorPlan />
      </div>
      <div className="w-full min-w-0">
        <CameraSection />
      </div>
    </div>
  );
}
