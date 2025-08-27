const SplineBackground = () => {
  return (
    <div className="fixed inset-0 w-full h-full -z-10 overflow-hidden">
      <iframe 
        src='https://my.spline.design/particles-Bii7SRdMeKoSzBeljEpz3rho/' 
        frameBorder='0' 
        width='100%' 
        height='100%'
        className="absolute inset-0"
        title="Spline 3D Background Animation"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-background/20 via-transparent to-background/20 pointer-events-none"></div>
    </div>
  );
};

export default SplineBackground;