
import { Star } from 'lucide-react';

const SuccessStories = () => {
  const stories = [
    {
      name: "M-Pesa Solutions",
      founder: "Wanjiku Mwangi",
      description: "\"The mentorship and funding we received helped us scale our fintech solution to over 500,000 users across East Africa in just 18 months.\"",
      industry: "Fintech",
      result: "$2.5M Series A",
      stars: 5,
    },
    {
      name: "Eco-Harvest",
      founder: "Daniel Odhiambo",
      description: "\"The connections we made through the acceleration program were invaluable. We've now partnered with three major agricultural distributors.\"",
      industry: "AgriTech",
      result: "300% YoY Growth",
      stars: 5,
    },
    {
      name: "HealthLink",
      founder: "Amina Hassan",
      description: "\"From concept to launch in 6 months - the technical resources and guidance we received helped us navigate regulatory challenges.\"",
      industry: "HealthTech",
      result: "National Recognition",
      stars: 4,
    },
  ];

  return (
    <section id="stories" className="section">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="animate-slide-up">Success Stories</h2>
          <p className="text-gray-600 max-w-2xl mx-auto animate-slide-up">
            Meet some of the innovative companies that have gone through our programs and achieved remarkable success.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {stories.map((story, index) => (
            <div 
              key={story.name} 
              className="card-gradient animate-slide-up"
              style={{ animationDelay: `${0.1 * (index + 1)}s` }}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-white">{story.name}</h3>
                  <p className="text-white/80 text-sm">Founded by {story.founder}</p>
                </div>
                <span className="px-3 py-1 bg-white/20 rounded-full text-xs">
                  {story.industry}
                </span>
              </div>
              
              <p className="mb-6 text-white/90 italic">{story.description}</p>
              
              <div className="flex justify-between items-center">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      size={16} 
                      fill={i < story.stars ? "white" : "none"} 
                      className="text-white"
                    />
                  ))}
                </div>
                <div className="px-3 py-1 bg-white/20 rounded-full text-sm">
                  {story.result}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-12 text-center">
          <a href="#contact" className="btn-secondary">
            Become Our Next Success Story
          </a>
        </div>
      </div>
    </section>
  );
};

export default SuccessStories;
