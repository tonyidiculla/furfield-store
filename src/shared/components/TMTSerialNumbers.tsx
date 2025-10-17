import { useState } from "react";
import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { Label } from "@/shared/components/ui/label";
import { Badge } from "@/shared/components/ui/badge";
import { Plus, X } from "lucide-react";

interface TMTSerialNumbersProps {
  serialNumbers: string[];
  onChange: (serialNumbers: string[]) => void;
  maxSerialNumbers?: number;
}

const TMTSerialNumbers = ({ serialNumbers, onChange, maxSerialNumbers = 5 }: TMTSerialNumbersProps) => {
  const [newSerialNumber, setNewSerialNumber] = useState("");

  const addSerialNumber = () => {
    if (newSerialNumber.trim() && 
        !serialNumbers.includes(newSerialNumber.trim()) && 
        serialNumbers.length < maxSerialNumbers) {
      onChange([...serialNumbers, newSerialNumber.trim()]);
      setNewSerialNumber("");
    }
  };

  const removeSerialNumber = (serialNumber: string) => {
    onChange(serialNumbers.filter(sn => sn !== serialNumber));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSerialNumber();
    }
  };

  return (
    <div className="space-y-3">
      <Label>TMT Serial Numbers (Max {maxSerialNumbers})</Label>
      
      {/* Display existing serial numbers */}
      {serialNumbers.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {serialNumbers.map((serialNumber, index) => (
            <Badge key={index} variant="secondary" className="flex items-center gap-1">
              {serialNumber}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0 hover:bg-destructive hover:text-destructive-foreground"
                onClick={() => removeSerialNumber(serialNumber)}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          ))}
        </div>
      )}

      {/* Add new serial number */}
      {serialNumbers.length < maxSerialNumbers && (
        <div className="flex gap-2">
          <Input
            value={newSerialNumber}
            onChange={(e) => setNewSerialNumber(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Enter TMT serial number"
            className="flex-1"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addSerialNumber}
            disabled={!newSerialNumber.trim() || serialNumbers.includes(newSerialNumber.trim())}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      )}

      {serialNumbers.length >= maxSerialNumbers && (
        <p className="text-sm text-muted-foreground">
          Maximum of {maxSerialNumbers} serial numbers reached
        </p>
      )}
    </div>
  );
};

export default TMTSerialNumbers;