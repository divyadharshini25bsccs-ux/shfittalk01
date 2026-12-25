export const EmptyState = ({ icon: Icon, title, description, action }) => {
  return (
    <div className="bg-white border border-dashed border-sand-300 rounded-3xl p-8 sm:p-12 text-center">
      {Icon && (
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-lavender-50 border border-lavender-100 flex items-center justify-center text-lavender-600">
          <Icon className="w-7 h-7" />
        </div>
      )}
      <h3 className="text-lg font-display font-semibold text-charcoal-900 mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-charcoal-500 max-w-md mx-auto leading-relaxed mb-6">
          {description}
        </p>
      )}
      {action && <div className="flex justify-center">{action}</div>}
    </div>
  );
};

export default EmptyState;
