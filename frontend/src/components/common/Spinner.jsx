const Spinner = ({ fullScreen = false, label = 'Loading...' }) => {
  const content = (
    <div className='flex flex-col items-center justify-center gap-3 py-12' role='status'>
      <div className='h-9 w-9 animate-spin rounded-full border-2 border-paper-300 border-t-forest-700' />
      {label && <p className='text-sm text-ink-500'>{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className='flex min-h-[60vh] items-center justify-center'>{content}</div>
    );
  }
  return content;
};

export default Spinner;
