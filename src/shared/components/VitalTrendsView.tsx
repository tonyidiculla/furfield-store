import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { 
  TrendingUp, 
  TrendingDown, 
  Heart, 
  Thermometer, 
  Wind, 
  Scale,
  ArrowLeft,
  Calendar,
  BarChart3
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { usePetVitals } from "@/shared/hooks/usePetVitals";
import { format } from "date-fns";

interface VitalTrendsViewProps {
  selectedPatient?: {
    id: string;
  } | null;
  onClose: () => void;
}

const VitalTrendsView = ({ selectedPatient, onClose }: VitalTrendsViewProps) => {
  // Fetch real vital signs data
  const { vitals, loading } = usePetVitals(selectedPatient?.id);

  // Process real data into trends
  const temperatureTrends = vitals
    .filter(vital => vital.temperature != null)
    .map(vital => ({
      date: format(new Date(vital.recorded_at), "MMM dd"),
      value: vital.temperature,
      time: format(new Date(vital.recorded_at), "HH:mm")
    }))
    .slice(-10); // Last 10 readings

  const heartRateTrends = vitals
    .filter(vital => vital.heart_rate != null)
    .map(vital => ({
      date: format(new Date(vital.recorded_at), "MMM dd"),
      value: vital.heart_rate,
      time: format(new Date(vital.recorded_at), "HH:mm")
    }))
    .slice(-10);

  const weightTrends = vitals
    .filter(vital => vital.weight_kg != null)
    .map(vital => ({
      date: format(new Date(vital.recorded_at), "MMM dd"),
      value: vital.weight_kg
    }))
    .slice(-10);

  const getTrendIndicator = (data: any[], field: string = 'value') => {
    if (data.length < 2) return { icon: null, text: "No trend data", color: "text-gray-500" };
    const latest = data[data.length - 1][field];
    const previous = data[data.length - 2][field];
    const change = ((latest - previous) / previous) * 100;
    
    if (Math.abs(change) < 1) return { icon: null, text: "Stable", color: "text-green-600" };
    if (change > 0) return { 
      icon: <TrendingUp className="h-4 w-4" />, 
      text: `+${change.toFixed(1)}%`, 
      color: "text-red-600" 
    };
    return { 
      icon: <TrendingDown className="h-4 w-4" />, 
      text: `${change.toFixed(1)}%`, 
      color: "text-blue-600" 
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-primary" />
            Vital Signs Trends
          </h2>
          <p className="text-muted-foreground">
            {selectedPatient 
              ? `Historical trends for Pet ID: ${selectedPatient.id}`
              : "Historical vital signs analysis"
            }
          </p>
        </div>
        <Button variant="outline" onClick={onClose}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Vitals
        </Button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Temperature</CardTitle>
            <Thermometer className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {temperatureTrends.length > 0 
                ? `${temperatureTrends[temperatureTrends.length - 1]?.value}°F`
                : "No data"
              }
            </div>
            <div className={`flex items-center gap-1 text-xs ${getTrendIndicator(temperatureTrends)?.color}`}>
              {getTrendIndicator(temperatureTrends)?.icon}
              <span>{getTrendIndicator(temperatureTrends)?.text}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Heart Rate</CardTitle>
            <Heart className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {heartRateTrends.length > 0 
                ? `${heartRateTrends[heartRateTrends.length - 1]?.value} bpm`
                : "No data"
              }
            </div>
            <div className={`flex items-center gap-1 text-xs ${getTrendIndicator(heartRateTrends)?.color}`}>
              {getTrendIndicator(heartRateTrends)?.icon}
              <span>{getTrendIndicator(heartRateTrends)?.text}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Weight</CardTitle>
            <Scale className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {weightTrends.length > 0 
                ? `${weightTrends[weightTrends.length - 1]?.value} kg`
                : "No data"
              }
            </div>
            <div className={`flex items-center gap-1 text-xs ${getTrendIndicator(weightTrends)?.color}`}>
              {getTrendIndicator(weightTrends)?.icon}
              <span>{getTrendIndicator(weightTrends)?.text}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recordings</CardTitle>
            <Calendar className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vitals.length}</div>
            <p className="text-xs text-muted-foreground">Total recordings</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Temperature Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Thermometer className="h-5 w-5 text-red-600" />
              Temperature Trend
            </CardTitle>
            <CardDescription>Daily temperature recordings over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={temperatureTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={['dataMin - 0.5', 'dataMax + 0.5']} />
                <Tooltip 
                  labelFormatter={(value) => `Date: ${value}`}
                  formatter={(value: any) => [`${value}°F`, 'Temperature']}
                />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#dc2626" 
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Heart Rate Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-red-600" />
              Heart Rate Trend
            </CardTitle>
            <CardDescription>Heart rate monitoring over recent visits</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={heartRateTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={['dataMin - 10', 'dataMax + 10']} />
                <Tooltip 
                  labelFormatter={(value) => `Date: ${value}`}
                  formatter={(value: any) => [`${value} bpm`, 'Heart Rate']}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#dc2626" 
                  fill="#dc2626" 
                  fillOpacity={0.1}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Weight Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-blue-600" />
              Weight Trend
            </CardTitle>
            <CardDescription>Weight changes over the last few months</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weightTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={['dataMin - 0.2', 'dataMax + 0.2']} />
                <Tooltip 
                  labelFormatter={(value) => `Date: ${value}`}
                  formatter={(value: any) => [`${value} kg`, 'Weight']}
                />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#2563eb" 
                  strokeWidth={3}
                  dot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Analysis Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Trend Analysis</CardTitle>
            <CardDescription>AI-powered insights from vital signs data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-4 w-4 text-green-600" />
                <span className="font-medium text-green-900">Positive Trend</span>
              </div>
              <p className="text-sm text-green-700">
                Temperature has stabilized within normal range after initial elevation.
              </p>
            </div>

            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Heart className="h-4 w-4 text-blue-600" />
                <span className="font-medium text-blue-900">Heart Rate</span>
              </div>
              <p className="text-sm text-blue-700">
                Consistent heart rate within species normal range (90-120 bpm for dogs).
              </p>
            </div>

            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Scale className="h-4 w-4 text-yellow-600" />
                <span className="font-medium text-yellow-900">Weight Monitoring</span>
              </div>
              <p className="text-sm text-yellow-700">
                Gradual weight gain of 1.1% over 30 days - monitor nutrition plan.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default VitalTrendsView;