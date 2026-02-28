const StatusBadge = ({ status }) => {
    return (
        <span className={`badge ${status === 'Reviewed' ? 'badge-reviewed' : 'badge-pending'}`}>
            {status === 'Reviewed' ? '✓ Reviewed' : '● Pending'}
        </span>
    );
};

export default StatusBadge;
