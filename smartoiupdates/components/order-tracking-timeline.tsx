import { CheckCircle, Clock, Package, Truck, MapPin } from "lucide-react"

interface TrackingStep {
  id: number
  status: string
  message: string
  location?: string
  createdAt: string
  isCompleted: boolean
  isCurrent: boolean
}

interface OrderTrackingTimelineProps {
  trackingHistory: TrackingStep[]
  currentStatus: string
}

export function OrderTrackingTimeline({ trackingHistory, currentStatus }: OrderTrackingTimelineProps) {
  const getStatusIcon = (status: string, isCompleted: boolean, isCurrent: boolean) => {
    const iconClass = `h-5 w-5 ${isCompleted ? "text-green-500" : isCurrent ? "text-blue-500" : "text-gray-400"}`

    switch (status) {
      case "pending":
      case "confirmed":
        return <Clock className={iconClass} />
      case "processing":
      case "packed":
        return <Package className={iconClass} />
      case "shipped":
      case "out_for_delivery":
        return <Truck className={iconClass} />
      case "delivered":
        return <CheckCircle className={iconClass} />
      default:
        return <Clock className={iconClass} />
    }
  }

  const getStatusColor = (isCompleted: boolean, isCurrent: boolean) => {
    if (isCompleted) return "border-green-500 bg-green-50"
    if (isCurrent) return "border-blue-500 bg-blue-50"
    return "border-gray-300 bg-gray-50"
  }

  return (
    <div className="space-y-4">
      <h4 className="font-semibold text-lg mb-4">Order Tracking</h4>
      <div className="relative">
        {trackingHistory.map((step, index) => (
          <div key={step.id} className="relative flex items-start space-x-4 pb-6">
            {/* Timeline line */}
            {index < trackingHistory.length - 1 && <div className="absolute left-6 top-8 w-0.5 h-16 bg-gray-200"></div>}

            {/* Status icon */}
            <div
              className={`flex-shrink-0 w-12 h-12 rounded-full border-2 flex items-center justify-center ${getStatusColor(step.isCompleted, step.isCurrent)}`}
            >
              {getStatusIcon(step.status, step.isCompleted, step.isCurrent)}
            </div>

            {/* Status details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h5
                  className={`font-medium capitalize ${step.isCompleted ? "text-green-700" : step.isCurrent ? "text-blue-700" : "text-gray-500"}`}
                >
                  {step.status.replace("_", " ")}
                </h5>
                <span className="text-sm text-gray-500">{new Date(step.createdAt).toLocaleString()}</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">{step.message}</p>
              {step.location && (
                <div className="flex items-center mt-2 text-xs text-gray-500">
                  <MapPin className="h-3 w-3 mr-1" />
                  {step.location}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
