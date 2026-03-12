const ProgressBar = ({ 
  progress = 0, 
  showLabel = true, 
  size = 'md',
  animated = true,
  className = '' 
}) => {
  // Determine color based on progress
  const getColor = () => {
    if (progress >= 70) return 'bg-green-500';
    if (progress >= 30) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };

  const clampedProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <div className={`w-full ${className}`}>
      <div className={`w-full ${sizeClasses[size]} bg-gray-200 dark:bg-dark-700 rounded-full overflow-hidden`}>
        <div
          className={`${getColor()} ${sizeClasses[size]} rounded-full transition-all duration-500 ease-out ${
            animated ? 'animate-pulse-soft' : ''
          }`}
          style={{ width: `${clampedProgress}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between mt-1">
          <span className="text-xs text-gray-500 dark:text-gray-400">Progresso</span>
          <span className={`text-xs font-medium ${
            progress >= 70 ? 'text-green-600 dark:text-green-400' :
            progress >= 30 ? 'text-yellow-600 dark:text-yellow-400' :
            'text-red-600 dark:text-red-400'
          }`}>
            {clampedProgress}%
          </span>
        </div>
      )}
    </div>
  );
};

export default ProgressBar;

