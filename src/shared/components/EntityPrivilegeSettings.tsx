import { EntityPrivilegeDisplay } from "@/shared/components/EntityPrivilegeDisplay";


const EntityPrivilegeSettings = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <EntityPrivilegeDisplay />
      </div>
    </div>
  );
};

export default EntityPrivilegeSettings;