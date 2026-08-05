import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { CheckCircle2, ArrowRight, Home } from 'lucide-react';

export default function CheckoutSuccess() {
  const [searchParams] = useSearchParams();
  const [product, setProduct] = useState('');
  const navigate = useNavigate();
  const orgId = searchParams.get('org_id');

  useEffect(() => {
    const product_name = searchParams.get('product');
    if (product_name) {
      setProduct(product_name);
    }

    // Verify user is authenticated
    (async () => {
      const authenticated = await base44.auth.isAuthenticated();
      if (!authenticated) {
        navigate('/');
      }
    })();
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
          {/* Success Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center animate-pulse">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
          </div>

          {/* Success Message */}
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Payment Successful!</h1>
          <p className="text-slate-600 mb-6">
            Your {product} job posting has been activated.
          </p>

          {/* Details */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 text-left">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Package</span>
                <span className="font-medium text-slate-900">{product}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Status</span>
                <span className="font-medium text-green-600">Active</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Transaction ID</span>
                <span className="font-mono text-xs text-slate-500">
                  {new Date().getTime().toString().slice(-8)}
                </span>
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="space-y-3">
            {orgId ? (
              <Link to={`/OrgJobEdit?org_id=${orgId}`} className="block">
                <Button className="w-full gap-2">
                  Create Your Job Listing
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            ) : (
              <Link to="/OrgJobDashboard" className="block">
                <Button className="w-full gap-2">
                  Go to Employer Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            )}
            <Link to="/JobProducts" className="block">
              <Button variant="outline" className="w-full gap-2">
                Buy More Credits
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/" className="block">
              <Button variant="ghost" className="w-full gap-2">
                <Home className="w-4 h-4" />
                Back to Home
              </Button>
            </Link>
          </div>

          {/* Support */}
          <p className="text-xs text-slate-500 mt-6">
            Need help? <a href="mailto:support@gainpower.org" className="text-blue-600 hover:underline">Contact support</a>
          </p>
        </div>
      </div>
    </div>
  );
}