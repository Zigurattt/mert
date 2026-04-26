import CaseApplications from "@/components/CaseApplications";

const MyApplications = () => {
  return (
    <div className="container mx-auto px-4 pt-6 pb-20 lg:pb-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">Ön Değerlendirmelerim</h1>
          <p className="text-muted-foreground text-sm">
            Avukatların danışmanlık taleplerinize sunduğu ön değerlendirmeler. Vekâlet ilişkisi yalnızca sizin ve avukatın AAÜT çerçevesinde yapacağı ön görüşme sonrasında kurulur.
          </p>
        </div>
        <CaseApplications />
      </div>
    </div>
  );
};

export default MyApplications;
