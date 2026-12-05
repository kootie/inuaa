
import { DollarSign, Users, Laptop, Building, PiggyBank } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const StartupCosts = () => {
  const costItems = [
    {
      title: "Initial Registration",
      description: "Legal registration, permits, and licenses required to operate in Kenya",
      amount: "KES 30,000 - 70,000",
      icon: <Building size={40} className="text-kenya-magenta" />,
      details: [
        "Business registration: KES 10,000",
        "Legal fees: KES 15,000 - 25,000",
        "Permits and licenses: KES 5,000 - 35,000"
      ]
    },
    {
      title: "Infrastructure Setup",
      description: "Essential technology, workspace, and equipment to get started",
      amount: "KES 150,000 - 500,000",
      icon: <Laptop size={40} className="text-kenya-magenta" />,
      details: [
        "Co-working space: KES 15,000 - 30,000/month",
        "Equipment and hardware: KES 100,000 - 300,000",
        "Software and tools: KES 35,000 - 170,000"
      ]
    },
    {
      title: "Team Building",
      description: "Minimum viable team to launch your startup",
      amount: "KES 250,000 - 800,000/month",
      icon: <Users size={40} className="text-kenya-magenta" />,
      details: [
        "Technical team: KES 100,000 - 400,000/month",
        "Sales/Marketing: KES 80,000 - 200,000/month",
        "Operations: KES 70,000 - 200,000/month"
      ]
    },
    {
      title: "Marketing & Customer Acquisition",
      description: "Initial marketing budget to acquire your first customers",
      amount: "KES 100,000 - 300,000",
      icon: <DollarSign size={40} className="text-kenya-magenta" />,
      details: [
        "Digital marketing: KES 50,000 - 150,000",
        "Events and networking: KES 30,000 - 100,000",
        "Content creation: KES 20,000 - 50,000"
      ]
    },
    {
      title: "Runway Requirements",
      description: "Recommended minimum operating capital before seeking investment",
      amount: "6-12 months",
      icon: <PiggyBank size={40} className="text-kenya-magenta" />,
      details: [
        "Minimum 6 months of operating expenses",
        "Includes team salaries, rent, and marketing",
        "Buffer for unexpected costs and opportunities"
      ]
    }
  ];

  return (
    <section id="costs" className="section bg-gray-50">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="animate-slide-up">Startup Costs in Kenya</h2>
          <p className="text-gray-600 max-w-2xl mx-auto animate-slide-up">
            Understanding the financial requirements for building a successful startup in Kenya is crucial for proper planning and fundraising. Here's a breakdown of typical costs you'll face.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {costItems.map((cost, index) => (
            <Card 
              key={cost.title} 
              className="hover:shadow-lg transition-shadow duration-300 hover:border-kenya-purple border-2 border-transparent animate-slide-up"
              style={{ animationDelay: `${0.1 * (index + 1)}s` }}
            >
              <CardHeader className="flex flex-col items-center">
                <div className="mb-3">{cost.icon}</div>
                <CardTitle className="text-xl text-kenya-magenta-title">{cost.title}</CardTitle>
                <CardDescription className="text-center">{cost.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-semibold text-center mb-4 text-kenya-purple">{cost.amount}</p>
                <ul className="space-y-2">
                  {cost.details.map((detail, i) => (
                    <li key={i} className="text-gray-600 text-sm flex items-start">
                      <span className="text-kenya-magenta mr-2">•</span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="mt-12 text-center">
          <p className="text-gray-600 max-w-2xl mx-auto mb-6">
            Our programs help you optimize your startup costs and connect you with potential investors and funding opportunities.
          </p>
          <a href="#contact" className="btn-primary">
            Get Cost Consultation
          </a>
        </div>
      </div>
    </section>
  );
};

export default StartupCosts;
