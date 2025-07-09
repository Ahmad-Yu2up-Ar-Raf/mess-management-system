const config = {
    appName: "DormFlow",
    appDescription:
      "Comprehensive workforce housing management system for HR teams to efficiently manage dormitories, rooms, and employee accommodations with real-time tracking and analytics.",
    domainName:
      process.env.NODE_ENV === "production"
        ? "https://dormflow.vercel.app"
        : "http://localhost:3000",
  };
  
  export default config;