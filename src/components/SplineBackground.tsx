import Spline from '@splinetool/react-spline';

const SplineBackground = () => {
  return (
    <div className="fixed inset-0 w-full h-full -z-10 opacity-30">
      <Spline
        scene="https://prod.spline.design/Tm4mMIMdT5uR766FdPmyb2a6/scene.splinecode"
        style={{
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

export default SplineBackground;