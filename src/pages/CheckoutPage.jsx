import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, CheckCircle2, Loader2, Tag } from 'lucide-react';

function CheckoutForm({ product, org, user }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');

  const finalPrice = appliedCoupon?.discount_type === 'free' ? 0 : product.price;
  const [error, setError] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const navigate = useNavigate();

  // Create payment intent
  useEffect(() => {
    const createIntent = async () => {
      try {
        const response = await base44.functions.invoke('createPaymentIntent', {
          amount: product.price,
          product_id: product.id,
          org_id: org.id,
          org_name: org.org_name,
          product_title: product.title,
        });
        setClientSecret(response.data.client_secret);
      } catch (err) {
        setError('Failed to initialize checkout. Please try again.');
      }
    };
    if (product && org) {
      createIntent();
    }
  }, [product, org]);

  const handleApplyCoupon = async () => {
    setCouponError('');
    setCouponLoading(true);
    try {
      const coupons = await base44.entities.Coupon.filter({ code: couponCode, status: 'active' });
      if (!coupons.length) {
        setCouponError('Invalid or expired coupon code.');
        return;
      }
      const coupon = coupons[0];
      if (coupon.max_uses && coupon.current_uses >= coupon.max_uses) {
        setCouponError('Coupon has reached its usage limit.');
        return;
      }
      if (coupon.discount_type !== 'free') {
        setCouponError('Only free job coupons are supported here right now.');
        return;
      }
      setAppliedCoupon(coupon);
    } catch (err) {
      setCouponError('Failed to apply coupon.');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleFreeCheckout = async () => {
    setLoading(true);
    setError('');
    try {
      await base44.entities.JobOrder.create({
        org_id: org.id,
        org_name: org.org_name,
        product_id: product.id,
        product_title: product.title,
        amount_cents: 0,
        stripe_session_id: 'free_' + Math.random().toString(36).slice(2, 10),
        stripe_customer_id: '',
        status: 'completed',
        expires_at: new Date(Date.now() + product.duration_days * 24 * 60 * 60 * 1000).toISOString(),
        coupon_code: appliedCoupon.code
      });

      await base44.entities.CouponRedemption.create({
        coupon_id: appliedCoupon.id,
        coupon_code: appliedCoupon.code,
        user_email: user.email,
        membership_type: product.title,
        original_price: product.price,
        discount_amount: product.price,
        final_price: 0
      });

      await base44.entities.Coupon.update(appliedCoupon.id, {
        current_uses: (appliedCoupon.current_uses || 0) + 1,
        status: ((appliedCoupon.current_uses || 0) + 1) >= appliedCoupon.max_uses ? 'used' : 'active'
      });

      navigate('/CheckoutSuccess?product=' + product.title);
    } catch (err) {
      setError(err.message || 'Checkout failed. Please try again.');
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (finalPrice === 0) {
      return handleFreeCheckout();
    }
    
    if (!stripe || !elements || !clientSecret) {
      setError('Checkout is not ready. Please refresh and try again.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: {},
        },
      });

      if (stripeError) {
        setError(stripeError.message);
        setLoading(false);
        return;
      }

      if (paymentIntent.status === 'succeeded') {
        // Create JobOrder record
        await base44.entities.JobOrder.create({
          org_id: org.id,
          org_name: org.org_name,
          product_id: product.id,
          product_title: product.title,
          amount_cents: Math.round(product.price * 100),
          stripe_session_id: paymentIntent.id,
          stripe_customer_id: paymentIntent.customer || '',
          status: 'completed',
          expires_at: new Date(Date.now() + product.duration_days * 24 * 60 * 60 * 1000).toISOString(),
        });

        navigate('/CheckoutSuccess?product=' + product.title);
      }
    } catch (err) {
      setError(err.message || 'Payment failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Order Summary */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
        <h3 className="font-semibold mb-3">Order Summary</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600">{product.title}</span>
            <span className="font-medium">${product.price.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Duration</span>
            <span className="font-medium">{product.duration_days} days</span>
          </div>
          {appliedCoupon && (
            <div className="flex justify-between text-green-600">
              <span>Discount ({appliedCoupon.code})</span>
              <span>-${product.price.toFixed(2)}</span>
            </div>
          )}
          <div className="border-t border-slate-200 pt-2 mt-2 flex justify-between font-semibold">
            <span>Total</span>
            <span>${finalPrice.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Coupon Code */}
      <div className="space-y-2">
        <label className="block text-sm font-medium">Coupon Code</label>
        <div className="flex gap-2">
          <Input
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            placeholder="e.g. JOBFREE-XXXXXX"
            disabled={!!appliedCoupon || loading}
          />
          <Button
            type="button"
            variant="outline"
            onClick={appliedCoupon ? () => { setAppliedCoupon(null); setCouponCode(''); } : handleApplyCoupon}
            disabled={!couponCode || loading || couponLoading}
          >
            {couponLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : appliedCoupon ? 'Remove' : 'Apply'}
          </Button>
        </div>
        {couponError && <p className="text-xs text-red-500">{couponError}</p>}
      </div>

      {/* Card Element */}
      {finalPrice > 0 && (
        <div className="space-y-2">
          <label className="block text-sm font-medium">Card Information</label>
          <div className="border border-input rounded-md p-3 bg-white">
            <CardElement
            options={{
              style: {
                base: {
                  fontSize: '14px',
                  color: '#000',
                  '::placeholder': { color: '#999' },
                },
                invalid: { color: '#dc2626' },
              },
            }}
            />
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex gap-3 p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={loading || (finalPrice > 0 && (!clientSecret || !stripe))}
        className="w-full"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
            Processing...
          </>
        ) : finalPrice === 0 ? (
          'Complete Free Order'
        ) : (
          `Pay $${finalPrice.toFixed(2)}`
        )}
      </Button>

      <p className="text-xs text-slate-500 text-center">
        Your payment is secure and encrypted. We never store card information.
      </p>
    </form>
  );
}

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const [product, setProduct] = useState(null);
  const [org, setOrg] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stripePromise, setStripePromise] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      try {
        const authenticated = await base44.auth.isAuthenticated();
        if (!authenticated) {
          base44.auth.redirectToLogin(window.location.href);
          return;
        }

        const me = await base44.auth.me();
        setUser(me);

        const productId = searchParams.get('product_id');
        const orgId = searchParams.get('org_id');

        if (!productId || !orgId) {
          navigate('/JobProducts');
          return;
        }

        const [products, orgs] = await Promise.all([
          base44.entities.JobProduct.filter({ id: productId }),
          base44.entities.Organization.filter({ id: orgId }),
        ]);

        if (!products[0] || !orgs[0]) {
          navigate('/JobProducts');
          return;
        }

        const configRes = await base44.functions.invoke('getStripeConfig', {});
        if (configRes.data?.publishable_key) {
          setStripePromise(loadStripe(configRes.data.publishable_key));
        }

        setProduct(products[0]);
        setOrg(orgs[0]);
      } catch (error) {
        console.error('Checkout init error:', error);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [searchParams, navigate]);

  if (loading) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!product || !org || !stripePromise) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 flex flex-col items-center justify-center">
        {!product || !org ? (
          <>
            <AlertCircle className="w-8 h-8 text-red-500 mb-2" />
            <p className="text-slate-600">Invalid checkout session. Please try again.</p>
          </>
        ) : (
          <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
        )}
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Secure Checkout</h1>
        <p className="text-slate-600 text-sm mt-1">Post a job on behalf of {org.org_name}</p>
      </div>

      <Elements stripe={stripePromise}>
        <CheckoutForm product={product} org={org} user={user} />
      </Elements>
    </div>
  );
}