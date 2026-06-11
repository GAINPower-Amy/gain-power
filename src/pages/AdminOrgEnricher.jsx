import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Search, Building2, Globe, MapPin, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function AdminOrgEnricher() {
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearching, setIsSearching] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [orgData, setOrgData] = useState(null);
    const { toast } = useToast();
    const navigate = useNavigate();

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;

        setIsSearching(true);
        try {
            const res = await base44.functions.invoke("enrichOrgData", { query: searchQuery });
            if (res.data?.data) {
                // Pre-fill form with AI results
                setOrgData({
                    org_name: res.data.data.org_name || "",
                    org_type: res.data.data.org_type || "other",
                    tagline: res.data.data.tagline || "",
                    about: res.data.data.about || "",
                    website: res.data.data.website || "",
                    primary_location: res.data.data.primary_location || "",
                    social_linkedin: res.data.data.social_linkedin || "",
                    social_twitter: res.data.data.social_twitter || "",
                    founding_year: res.data.data.founding_year || "",
                    logo: res.data.data.logo_url || "",
                    cover_image: res.data.data.cover_image_url || "",
                    status: "approved" // Default to approved since admin is creating it
                });
                toast({
                    title: "Research Complete",
                    description: "AI has found information about this organization.",
                });
            } else if (res.data?.error) {
                throw new Error(res.data.error);
            }
        } catch (error) {
            toast({
                title: "Error searching",
                description: error.message || "Could not fetch data. Try again.",
                variant: "destructive"
            });
        } finally {
            setIsSearching(false);
        }
    };

    const handleSave = async () => {
        if (!orgData?.org_name) {
            toast({ title: "Name required", variant: "destructive" });
            return;
        }

        setIsSaving(true);
        try {
            // Prevent duplicates
            if (orgData.website) {
                const existingUrl = await base44.entities.Organization.filter({ website: orgData.website });
                if (existingUrl.length > 0) {
                    toast({ title: "Duplicate Website", description: "An organization with this website already exists.", variant: "destructive" });
                    setIsSaving(false);
                    return;
                }
            }
            
            const existingName = await base44.entities.Organization.filter({ org_name: orgData.org_name });
            if (existingName.length > 0) {
                toast({ title: "Duplicate Name", description: "An organization with this exact name already exists.", variant: "destructive" });
                setIsSaving(false);
                return;
            }

            // Check if slug needed, but backend often handles it or we can pass a basic one
            const newOrg = await base44.entities.Organization.create({
                ...orgData,
                slug: orgData.org_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
            });
            
            toast({
                title: "Organization Created!",
                description: `${newOrg.org_name} has been added to the directory.`,
            });
            
            navigate(`/org/${newOrg.slug}`);
        } catch (error) {
            toast({
                title: "Error saving organization",
                description: error.message,
                variant: "destructive"
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">AI Organization Builder</h1>
                <p className="text-muted-foreground mt-2">
                    Enter an organization's name or website. Our AI will search the web to gather their mission, location, and social links to automatically draft a profile.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Search Web for Organization</CardTitle>
                    <CardDescription>Type the name or domain (e.g. "ACLU" or "aclu.org")</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSearch} className="flex gap-4">
                        <Input 
                            placeholder="e.g. EMILY's List, progressivecoders.com..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="flex-1"
                        />
                        <Button type="submit" disabled={isSearching || !searchQuery.trim()} className="gap-2">
                            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                            {isSearching ? "Searching Web..." : "AI Auto-Fill"}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {orgData && (
                <Card className="border-primary/20 shadow-md">
                    <CardHeader className="bg-slate-50 border-b">
                        <CardTitle className="text-xl">Review &amp; Edit Profile</CardTitle>
                        <CardDescription>Make any adjustments before saving to the live directory.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6 pt-6">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label>Organization Name *</Label>
                                <Input 
                                    value={orgData.org_name} 
                                    onChange={e => setOrgData({...orgData, org_name: e.target.value})} 
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Organization Type</Label>
                                <select 
                                    className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    value={orgData.org_type}
                                    onChange={e => setOrgData({...orgData, org_type: e.target.value})}
                                >
                                    <option value="nonprofit_advocacy">Nonprofit / Advocacy</option>
                                    <option value="political_consulting">Political Consulting</option>
                                    <option value="candidate_campaign">Candidate Campaign</option>
                                    <option value="labor_union">Labor Union</option>
                                    <option value="pac_super_pac">PAC / Super PAC</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <Label>Logo URL</Label>
                                <Input 
                                    value={orgData.logo} 
                                    onChange={e => setOrgData({...orgData, logo: e.target.value})} 
                                    placeholder="https://..."
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Cover Image URL</Label>
                                <Input 
                                    value={orgData.cover_image} 
                                    onChange={e => setOrgData({...orgData, cover_image: e.target.value})} 
                                    placeholder="https://..."
                                />
                            </div>

                            <div className="space-y-2 col-span-2">
                                <Label>Tagline</Label>
                                <Input 
                                    value={orgData.tagline} 
                                    onChange={e => setOrgData({...orgData, tagline: e.target.value})} 
                                />
                            </div>

                            <div className="space-y-2 col-span-2">
                                <Label>About (Description)</Label>
                                <Textarea 
                                    rows={5}
                                    value={orgData.about} 
                                    onChange={e => setOrgData({...orgData, about: e.target.value})} 
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Website</Label>
                                <Input 
                                    value={orgData.website} 
                                    onChange={e => setOrgData({...orgData, website: e.target.value})} 
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Primary Location</Label>
                                <Input 
                                    value={orgData.primary_location} 
                                    onChange={e => setOrgData({...orgData, primary_location: e.target.value})} 
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>LinkedIn URL</Label>
                                <Input 
                                    value={orgData.social_linkedin} 
                                    onChange={e => setOrgData({...orgData, social_linkedin: e.target.value})} 
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Twitter/X URL</Label>
                                <Input 
                                    value={orgData.social_twitter} 
                                    onChange={e => setOrgData({...orgData, social_twitter: e.target.value})} 
                                />
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="bg-slate-50 border-t justify-end gap-4">
                        <Button variant="outline" onClick={() => setOrgData(null)}>Cancel</Button>
                        <Button onClick={handleSave} disabled={isSaving}>
                            {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                            Create Organization
                        </Button>
                    </CardFooter>
                </Card>
            )}
        </div>
    );
}