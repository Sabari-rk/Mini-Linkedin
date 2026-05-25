"use client";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import {
  Briefcase,
  Search,
  MapPin,
  Building,
  Clock,
  DollarSign,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Filter,
  CheckCircle,
  Star,
  ChevronDown,
  X,
} from "lucide-react";
import Link from "next/link";

const JOBS = [
  {
    id: "j1",
    title: "Senior Frontend Developer",
    company: "TechCorp",
    location: "San Francisco, CA (Hybrid)",
    type: "Full-time",
    salary: "$120K - $160K",
    posted: "2 days ago",
    applicants: 134,
    skills: ["React", "TypeScript", "GraphQL"],
    promoted: true,
    easy_apply: true,
    description: "We're looking for a Senior Frontend Developer to join our growing team and help build the next generation of our platform.",
    companySize: "1,001-5,000",
    industry: "Technology",
    color: "from-blue-500 to-blue-700",
  },
  {
    id: "j2",
    title: "Product Manager",
    company: "StartupXYZ",
    location: "New York, NY (Remote)",
    type: "Full-time",
    salary: "$100K - $130K",
    posted: "1 day ago",
    applicants: 89,
    skills: ["Product Strategy", "Agile", "Analytics"],
    promoted: false,
    easy_apply: true,
    description: "Join our product team to drive the vision and roadmap for our core platform products.",
    companySize: "51-200",
    industry: "SaaS",
    color: "from-purple-500 to-purple-700",
  },
  {
    id: "j3",
    title: "UX Designer",
    company: "DesignStudio",
    location: "Austin, TX (On-site)",
    type: "Full-time",
    salary: "$90K - $115K",
    posted: "3 days ago",
    applicants: 212,
    skills: ["Figma", "User Research", "Prototyping"],
    promoted: false,
    easy_apply: false,
    description: "Create beautiful, intuitive user experiences for our award-winning design platform.",
    companySize: "11-50",
    industry: "Design",
    color: "from-pink-500 to-pink-700",
  },
  {
    id: "j4",
    title: "Backend Engineer",
    company: "Stripe",
    location: "Seattle, WA (Remote)",
    type: "Full-time",
    salary: "$140K - $190K",
    posted: "5 days ago",
    applicants: 445,
    skills: ["Go", "Distributed Systems", "PostgreSQL"],
    promoted: true,
    easy_apply: true,
    description: "Build and scale the payment infrastructure that powers millions of businesses worldwide.",
    companySize: "1,001-5,000",
    industry: "Fintech",
    color: "from-green-500 to-green-700",
  },
  {
    id: "j5",
    title: "Data Scientist",
    company: "Analytics Corp",
    location: "Boston, MA (Hybrid)",
    type: "Full-time",
    salary: "$110K - $145K",
    posted: "1 week ago",
    applicants: 167,
    skills: ["Python", "Machine Learning", "SQL"],
    promoted: false,
    easy_apply: true,
    description: "Drive data-driven decisions across the organization by building models and insights.",
    companySize: "201-500",
    industry: "Analytics",
    color: "from-orange-500 to-orange-700",
  },
  {
    id: "j6",
    title: "DevOps Engineer",
    company: "CloudSystems",
    location: "Denver, CO (Remote)",
    type: "Full-time",
    salary: "$115K - $150K",
    posted: "2 weeks ago",
    applicants: 78,
    skills: ["Kubernetes", "Terraform", "AWS"],
    promoted: false,
    easy_apply: false,
    description: "Build and maintain the infrastructure that powers our cloud-native applications.",
    companySize: "501-1,000",
    industry: "Cloud Computing",
    color: "from-teal-500 to-teal-700",
  },
];

function ApplicationModal({ job, onClose, onSubmit }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ phone: "", linkedin: "", portfolio: "", coverLetter: "" });

  const handleSubmit = () => {
    setStep(3);
    setTimeout(() => {
      onSubmit(job.id);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h3 className="font-bold text-lg text-gray-900">{job.title}</h3>
            <p className="text-sm text-gray-500">{job.company} • {job.location}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {step === 1 && (
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900">Contact Information</h4>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Phone Number</label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="+1 (555) 000-0000"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">LinkedIn Profile URL</label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://linkedin.com/in/yourname"
                  value={formData.linkedin}
                  onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                />
              </div>
              <Button className="w-full bg-blue-600 text-white" onClick={() => setStep(2)}>
                Continue
              </Button>
            </div>
          )}
          {step === 2 && (
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900">Additional Information</h4>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Portfolio / Website (optional)</label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://yourportfolio.com"
                  value={formData.portfolio}
                  onChange={(e) => setFormData({ ...formData, portfolio: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Cover Letter (optional)</label>
                <textarea
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows={4}
                  placeholder="Tell them why you're a great fit..."
                  value={formData.coverLetter}
                  onChange={(e) => setFormData({ ...formData, coverLetter: e.target.value })}
                />
              </div>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>Back</Button>
                <Button className="flex-1 bg-blue-600 text-white" onClick={handleSubmit}>Submit Application</Button>
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h4 className="font-bold text-lg text-gray-900 mb-2">Application Submitted!</h4>
              <p className="text-sm text-gray-500">Your application to {job.company} has been sent.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function JobsPage() {
  const { user } = useAuth();
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [selectedJob, setSelectedJob] = useState(JOBS[0]);
  const [applyingJob, setApplyingJob] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const toggleSave = (jobId) => {
    setSavedJobs((prev) => {
      const next = new Set(prev);
      next.has(jobId) ? next.delete(jobId) : next.add(jobId);
      return next;
    });
  };

  const handleApply = (jobId) => {
    if (selectedJob?.easy_apply) {
      setApplyingJob(selectedJob);
    }
  };

  const handleApplicationSubmit = (jobId) => {
    setAppliedJobs((prev) => new Set([...prev, jobId]));
    setApplyingJob(null);
  };

  const filteredJobs = JOBS.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLocation =
      !locationFilter || job.location.toLowerCase().includes(locationFilter.toLowerCase());
    const matchesType = typeFilter === "all" || job.type === typeFilter;
    return matchesSearch && matchesLocation && matchesType;
  });

  return (
    <div className="min-h-screen bg-gray-100 pt-4">
      {applyingJob && (
        <ApplicationModal
          job={applyingJob}
          onClose={() => setApplyingJob(null)}
          onSubmit={handleApplicationSubmit}
        />
      )}
      <div className="max-w-6xl mx-auto px-4 py-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Jobs</h1>

        {/* Search bar */}
        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Job title, keyword, or company"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="relative flex-1">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="City, state, or remote"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                />
              </div>
              <Button className="bg-blue-600 text-white px-6">Search</Button>
            </div>
            <div className="flex gap-2 mt-3 flex-wrap">
              {["all", "Full-time", "Part-time", "Contract", "Remote"].map((type) => (
                <button
                  key={type}
                  onClick={() => setTypeFilter(type)}
                  className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                    typeFilter === type
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-600 border-gray-300 hover:border-blue-400"
                  }`}
                >
                  {type === "all" ? "All types" : type}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Job list */}
          <div className="lg:col-span-2 space-y-2">
            <p className="text-sm text-gray-500">{filteredJobs.length} jobs found</p>
            {filteredJobs.map((job) => (
              <Card
                key={job.id}
                className={`cursor-pointer hover:shadow-md transition-all ${
                  selectedJob?.id === job.id ? "ring-2 ring-blue-500" : ""
                }`}
                onClick={() => setSelectedJob(job)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${job.color} flex items-center justify-center text-white font-bold text-sm shrink-0`}>
                      {job.company[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <h4 className="font-semibold text-gray-900 text-sm">{job.title}</h4>
                        {job.promoted && (
                          <span className="text-xs text-yellow-600 bg-yellow-50 px-1.5 py-0.5 rounded">Promoted</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-600">{job.company}</p>
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <MapPin className="h-3 w-3" />
                        {job.location}
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-gray-400">{job.posted}</span>
                        {appliedJobs.has(job.id) ? (
                          <span className="text-xs text-green-600 flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" /> Applied
                          </span>
                        ) : job.easy_apply ? (
                          <span className="text-xs text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">Easy Apply</span>
                        ) : null}
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleSave(job.id); }}
                      className="text-gray-400 hover:text-blue-600 shrink-0 mt-0.5"
                    >
                      {savedJobs.has(job.id) ? <BookmarkCheck className="h-4 w-4 text-blue-600" /> : <Bookmark className="h-4 w-4" />}
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Job detail */}
          <div className="lg:col-span-3">
            {selectedJob ? (
              <Card className="sticky top-20">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4">
                      <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${selectedJob.color} flex items-center justify-center text-white font-bold text-2xl`}>
                        {selectedJob.company[0]}
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">{selectedJob.title}</h2>
                        <p className="text-gray-600">{selectedJob.company}</p>
                        <div className="flex items-center gap-2 text-sm text-gray-400 mt-1">
                          <MapPin className="h-4 w-4" />
                          {selectedJob.location}
                          <span>•</span>
                          <Clock className="h-4 w-4" />
                          {selectedJob.posted}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleSave(selectedJob.id)}
                      className="p-2 hover:bg-gray-100 rounded-full"
                    >
                      {savedJobs.has(selectedJob.id) ? (
                        <BookmarkCheck className="h-5 w-5 text-blue-600" />
                      ) : (
                        <Bookmark className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </div>

                  <div className="flex gap-2 mb-4 flex-wrap">
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">{selectedJob.type}</span>
                    <span className="px-3 py-1 bg-green-50 text-green-700 text-sm rounded-full flex items-center gap-1">
                      <DollarSign className="h-3 w-3" />
                      {selectedJob.salary}
                    </span>
                    <span className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full">
                      {selectedJob.applicants} applicants
                    </span>
                  </div>

                  <div className="flex gap-3 mb-6">
                    {appliedJobs.has(selectedJob.id) ? (
                      <Button className="flex-1 bg-green-600 text-white" disabled>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Applied
                      </Button>
                    ) : (
                      <Button
                        className="flex-1 bg-blue-600 text-white"
                        onClick={() => handleApply(selectedJob.id)}
                      >
                        {selectedJob.easy_apply ? "Easy Apply" : "Apply Now"}
                      </Button>
                    )}
                    <Button variant="outline" onClick={() => toggleSave(selectedJob.id)}>
                      {savedJobs.has(selectedJob.id) ? "Saved" : "Save"}
                    </Button>
                  </div>

                  <div className="border-t pt-4 space-y-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">About this role</h4>
                      <p className="text-sm text-gray-600 leading-relaxed">{selectedJob.description}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Skills</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedJob.skills.map((skill) => (
                          <span key={skill} className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Company size</p>
                        <p className="font-medium text-gray-900">{selectedJob.companySize} employees</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Industry</p>
                        <p className="font-medium text-gray-900">{selectedJob.industry}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-12 text-center text-gray-400">
                  <Briefcase className="h-12 w-12 mx-auto mb-3 opacity-40" />
                  <p>Select a job to view details</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
