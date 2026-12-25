export const Card = ({ children, className = '', padding = 'p-6', hover = false, ...props }) => {
  return (
    <div
      className={`bg-white border border-sand-200 rounded-2xl shadow-soft ${padding} ${
        hover ? 'transition-all duration-200 hover:shadow-card hover:-translate-y-0.5' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
