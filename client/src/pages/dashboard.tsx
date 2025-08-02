import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { AlertCircle, TrendingUp, FileText, Mic, Image, Play, Download } from "lucide-react";
import { Alert, AlertDescription } from "../components/ui/alert";

interface Headline {
  id: string;
  title: string;
  url: string;
  publishedAt: string;
  trendScore: number;
  source: {
    name: string;
  };
  summary?: string;
  imageUrl?: string;
}

interface Article {
  id: string;
  fullText: string;
  author?: string;
  factScore: number;
  factCheckStatus: string;
  wordCount: number;
  readingTime: number;
}

interface Script {
  id: string;
  finalScript: string;
  complianceScore: number;
  qualityScore: number;
  status: string;
  createdAt: string;
}

export default function Dashboard() {
  const [searchTerms, setSearchTerms] = useState("");
  const [selectedHeadlines, setSelectedHeadlines] = useState<string[]>([]);
  const [selectedArticles, setSelectedArticles] = useState<string[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [authForm, setAuthForm] = useState({ username: "", password: "" });
  const queryClient = useQueryClient();

  // Check user authentication
  const { data: userData, isError: userError } = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      const response = await fetch("/api/user");
      if (!response.ok) throw new Error("Not authenticated");
      return response.json();
    },
    retry: false,
  });

  // Update authentication state
  React.useEffect(() => {
    setIsLoading(false);
    setIsAuthenticated(!!userData?.user && !userError);
  }, [userData, userError]);

  // Fetch headlines
  const { data: headlinesData, isLoading: headlinesLoading } = useQuery({
    queryKey: ["headlines"],
    queryFn: async () => {
      const response = await fetch("/api/news/headlines");
      if (!response.ok) throw new Error("Failed to fetch headlines");
      return response.json();
    },
    enabled: isAuthenticated,
  });

  // Fetch user scripts
  const { data: scriptsData } = useQuery({
    queryKey: ["scripts"],
    queryFn: async () => {
      const response = await fetch("/api/scripts");
      if (!response.ok) throw new Error("Failed to fetch scripts");
      return response.json();
    },
    enabled: isAuthenticated,
  });

  // News aggregation mutation
  const aggregateNewsMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/news/aggregate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          searchTerms: searchTerms.split(",").map(term => term.trim()).filter(Boolean),
        }),
      });
      if (!response.ok) throw new Error("Failed to aggregate news");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["headlines"] });
    },
  });

  // Grade headlines mutation
  const gradeHeadlineMutation = useMutation({
    mutationFn: async (headlineId: string) => {
      const response = await fetch(`/api/news/headlines/${headlineId}/grade`, {
        method: "POST",
      });
      if (!response.ok) throw new Error("Failed to grade headline");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["headlines"] });
    },
  });

  // Collect articles mutation
  const collectArticlesMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/news/articles/collect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ headlineIds: selectedHeadlines }),
      });
      if (!response.ok) throw new Error("Failed to collect articles");
      return response.json();
    },
    onSuccess: () => {
      setSelectedHeadlines([]);
      queryClient.invalidateQueries({ queryKey: ["articles"] });
    },
  });

  // Authentication mutations
  const loginMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(authForm),
      });
      if (!response.ok) throw new Error("Login failed");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      setAuthForm({ username: "", password: "" });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(authForm),
      });
      if (!response.ok) throw new Error("Registration failed");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      setAuthForm({ username: "", password: "" });
    },
  });

  const headlines: Headline[] = headlinesData?.headlines || [];
  const scripts: Script[] = scriptsData?.scripts || [];

  const handleHeadlineSelect = (headlineId: string) => {
    setSelectedHeadlines(prev => 
      prev.includes(headlineId) 
        ? prev.filter(id => id !== headlineId)
        : [...prev, headlineId]
    );
  };

  const getTrendBadgeColor = (score: number) => {
    if (score >= 8) return "bg-green-500";
    if (score >= 6) return "bg-yellow-500";
    return "bg-red-500";
  };

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="text-center py-8">
          <div className="text-lg">Loading...</div>
        </div>
      </div>
    );
  }

  // Show login form if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Welcome to Vertek News</CardTitle>
              <CardDescription>
                Please login or create an account to access the dashboard
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Input
                  placeholder="Username"
                  value={authForm.username}
                  onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                />
                <Input
                  type="password"
                  placeholder="Password"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                />
              </div>
              <div className="flex gap-2">
                <Button 
                  onClick={() => loginMutation.mutate()}
                  disabled={loginMutation.isPending || !authForm.username || !authForm.password}
                  className="flex-1"
                >
                  {loginMutation.isPending ? "Logging in..." : "Login"}
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => registerMutation.mutate()}
                  disabled={registerMutation.isPending || !authForm.username || !authForm.password}
                  className="flex-1"
                >
                  {registerMutation.isPending ? "Creating..." : "Sign Up"}
                </Button>
              </div>
              {(loginMutation.isError || registerMutation.isError) && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {loginMutation.error?.message || registerMutation.error?.message || "Authentication failed"}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Vertek News Dashboard</h1>
          <p className="text-muted-foreground">AI-Powered News Aggregation & Script Generation</p>
          <p className="text-sm text-muted-foreground">Welcome, {userData?.user?.username}!</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={() => aggregateNewsMutation.mutate()}
            disabled={aggregateNewsMutation.isPending}
          >
            {aggregateNewsMutation.isPending ? "Aggregating..." : "Refresh News"}
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            News Search
          </CardTitle>
          <CardDescription>
            Enter search terms separated by commas to find trending news
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="e.g. technology, AI, politics, sports"
              value={searchTerms}
              onChange={(e) => setSearchTerms(e.target.value)}
              className="flex-1"
            />
            <Button 
              onClick={() => aggregateNewsMutation.mutate()}
              disabled={aggregateNewsMutation.isPending || !searchTerms.trim()}
            >
              Search
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="headlines" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="headlines">Headlines ({headlines.length})</TabsTrigger>
          <TabsTrigger value="articles">Articles</TabsTrigger>
          <TabsTrigger value="scripts">Scripts ({scripts.length})</TabsTrigger>
          <TabsTrigger value="media">Media</TabsTrigger>
        </TabsList>

        {/* Headlines Tab */}
        <TabsContent value="headlines" className="space-y-4">
          {selectedHeadlines.length > 0 && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="flex justify-between items-center">
                <span>{selectedHeadlines.length} headlines selected</span>
                <Button 
                  size="sm" 
                  onClick={() => collectArticlesMutation.mutate()}
                  disabled={collectArticlesMutation.isPending}
                >
                  {collectArticlesMutation.isPending ? "Collecting..." : "Collect Articles"}
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {headlinesLoading ? (
            <div className="text-center py-8">Loading headlines...</div>
          ) : (
            <div className="grid gap-4">
              {headlines.map((headline) => (
                <Card 
                  key={headline.id} 
                  className={`cursor-pointer transition-colors ${
                    selectedHeadlines.includes(headline.id) 
                      ? "ring-2 ring-primary" 
                      : "hover:bg-muted/50"
                  }`}
                  onClick={() => handleHeadlineSelect(headline.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-2">{headline.title}</h3>
                        {headline.summary && (
                          <p className="text-muted-foreground text-sm mb-2">
                            {headline.summary}
                          </p>
                        )}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{headline.source?.name}</span>
                          <span>•</span>
                          <span>{new Date(headline.publishedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge className={getTrendBadgeColor(headline.trendScore)}>
                          Trend: {headline.trendScore}/10
                        </Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            gradeHeadlineMutation.mutate(headline.id);
                          }}
                          disabled={gradeHeadlineMutation.isPending}
                        >
                          Re-grade
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Articles Tab */}
        <TabsContent value="articles">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Collected Articles
              </CardTitle>
              <CardDescription>
                Full articles ready for fact-checking and script generation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                Select headlines and collect articles to view them here
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Scripts Tab */}
        <TabsContent value="scripts" className="space-y-4">
          {scripts.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">
                  No scripts generated yet. Create articles first to generate scripts.
                </p>
              </CardContent>
            </Card>
          ) : (
            scripts.map((script) => (
              <Card key={script.id}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>Script #{script.id.slice(0, 8)}</span>
                    <div className="flex gap-2">
                      <Badge variant={script.status === "approved" ? "default" : "secondary"}>
                        {script.status}
                      </Badge>
                      <Badge variant="outline">
                        Quality: {script.qualityScore}/100
                      </Badge>
                    </div>
                  </CardTitle>
                  <CardDescription>
                    Created {new Date(script.createdAt).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-muted p-4 rounded-lg">
                      <p className="text-sm">
                        {script.finalScript.substring(0, 200)}...
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Play className="w-4 h-4 mr-2" />
                        Preview
                      </Button>
                      <Button size="sm" variant="outline">
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* Media Tab */}
        <TabsContent value="media">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mic className="w-5 h-5" />
                Media Generation
              </CardTitle>
              <CardDescription>
                Generate TTS audio and image prompts for your scripts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                Generate scripts first to create media assets
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}