const STATUS_COLOR_MAP = {
  booked: { background: '#dbeafe', color: '#1d4ed8' },
  'in-transit': { background: '#ffedd5', color: '#c2410c' },
  'out-for-delivery': { background: '#f3e8ff', color: '#7e22ce' },
  delivered: { background: '#dcfce7', color: '#15803d' },
  cancelled: { background: '#f3f4f6', color: '#4b5563' },
};

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) => {
  const badgeStyle = STATUS_COLOR_MAP[status] || {
    background: '#f3f4f6',
    color: '#374151',
  };

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div className="parcel-id-group">
          <span className="tracking-id">{trackingId}</span>
          {serviceType === 'express' && (
            <span className="express-tag">EXPRESS</span>
          )}
        </div>
        <span
          className="status-pill"
          style={{
            backgroundColor: badgeStyle.background,
            color: badgeStyle.color,
          }}
        >
          {status}
        </span>
      </div>

      <div className="parcel-card-body">
        <div className="parcel-meta-item">
          <span className="parcel-meta-label">Destination</span>
          <span className="parcel-meta-value">{destinationCity}</span>
        </div>
        <div className="parcel-meta-item">
          <span className="parcel-meta-label">Weight</span>
          <span className="parcel-meta-value">{weightKg} kg</span>
        </div>
        <div className="parcel-meta-item">
          <span className="parcel-meta-label">Service</span>
          <span className="parcel-meta-value">{serviceType}</span>
        </div>
        <div className="parcel-meta-item">
          <span className="parcel-meta-label">Charge</span>
          <span className="parcel-meta-value">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
};

export default ParcelCard;
