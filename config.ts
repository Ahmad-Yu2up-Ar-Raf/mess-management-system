const config = {
    appName: "DormFlow",
    appDescription:
      "Comprehensive workforce housing management system for HR teams to efficiently manage dormitories, rooms, and employee accommodations with real-time tracking and analytics.",
    domainName:
      process.env.NODE_ENV === "development"
        ? "http://localhost:3000"
        : "https://dormflow.vercel.app",
  };
  
  export default config;