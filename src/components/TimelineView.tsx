import React from 'react';
import {
  Eye,
  Users,
  CheckCircle,
  FileText,
  Flame,
  Package,
  CheckCheck,
  AlertCircle,
} from 'lucide-react';
import { TimelineEvent } from '../types';
import { formatDateTime } from '../utils/formatting';

interface TimelineViewProps {
  events: TimelineEvent[];
}

const getEventIcon = (type: string) => {
  switch (type) {
    case 'customer_detected':
      return <Eye className="w-5 h-5" />;
    case 'seated':
      return <Users className="w-5 h-5" />;
    case 'waiter_arrived':
      return <CheckCircle className="w-5 h-5" />;
    case 'order_placed':
      return <FileText className="w-5 h-5" />;
    case 'preparing':
      return <Flame className="w-5 h-5" />;
    case 'ready':
      return <Package className="w-5 h-5" />;
    case 'served':
      return <CheckCheck className="w-5 h-5" />;
    default:
      return <AlertCircle className="w-5 h-5" />;
  }
};

const getEventColor = (type: string) => {
  switch (type) {
    case 'customer_detected':
      return 'bg-[#4285f4]/10 text-[#1967d2]';
    case 'seated':
      return 'bg-[#34a853]/10 text-[#137333]';
    case 'waiter_arrived':
      return 'bg-[#00bcd4]/10 text-[#008ba3]';
    case 'order_placed':
      return 'bg-[#fbbc05]/15 text-[#9a6700]';
    case 'preparing':
      return 'bg-[#ea4335]/10 text-[#c5221f]';
    case 'ready':
      return 'bg-[#fbbc05]/15 text-[#9a6700]';
    case 'served':
      return 'bg-[#34a853]/10 text-[#137333]';
    default:
      return 'bg-[#f8f9fa] text-[#5f6368]';
  }
};

const getEventLabel = (type: string) => {
  switch (type) {
    case 'customer_detected':
      return 'Customer Detected';
    case 'seated':
      return 'Seated';
    case 'waiter_arrived':
      return 'Waiter Arrived';
    case 'order_placed':
      return 'Order Placed';
    case 'preparing':
      return 'Preparing';
    case 'ready':
      return 'Ready at Pass';
    case 'served':
      return 'Served';
    default:
      return 'Unknown Event';
  }
};

const TimelineView: React.FC<TimelineViewProps> = ({ events }) => {
  return (
    <div className="space-y-4">
      {events.map((event, index) => {
        const shouldShowDuration =
          typeof event.durationFromPrevious === 'number' &&
          event.durationFromPrevious > 0;

        return (
          <div key={event.id} className="relative">
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${getEventColor(event.type)} font-semibold`}>
                  {getEventIcon(event.type)}
                </div>
                {index < events.length - 1 && (
                  <div className="my-1 h-12 w-px bg-gradient-to-b from-[#e8eaed] to-transparent"></div>
                )}
              </div>

              <div className="flex-1 pt-1">
                <div className="font-semibold text-[#3c4043]">
                  {getEventLabel(event.type)}
                </div>
                <div className="mt-0.5 font-mono text-xs text-[#5f6368]">
                  {formatDateTime(event.timestamp)}
                </div>
                {event.description && (
                  <div className="mt-1 text-sm text-[#3c4043]">
                    {event.description}
                  </div>
                )}
                {shouldShowDuration && (
                  <div className="mt-1 inline-flex rounded bg-[#4285f4]/10 px-2 py-0.5 text-xs font-semibold text-[#1967d2]">
                    +{event.durationFromPrevious}m from previous
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TimelineView;
