import StandardizedHeader from '../StandardizedHeader';

interface EntityHeaderProps {
  title?: string;
  subtitle?: string;
  homeRoute?: string;
}

const EntityHeader = ({ title, subtitle, homeRoute }: EntityHeaderProps) => {
  return (
    <StandardizedHeader 
      type="entity" 
      title={title} 
      subtitle={subtitle}
      homeRoute={homeRoute || '/hms-home'}
    />
  );
};

export default EntityHeader;