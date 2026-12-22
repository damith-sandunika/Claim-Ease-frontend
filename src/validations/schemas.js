import * as Yup from 'yup';

export const loginSchema = Yup.object({
  email: Yup.string().email('Enter a valid email').required('Email is required'),
  password: Yup.string().required('Password is required'),
});

export const registerSchema = Yup.object({
  fullName: Yup.string().min(2, 'Too short').required('Full name is required'),
  email: Yup.string().email('Enter a valid email').required('Email is required'),
  phone: Yup.string().min(9, 'Enter a valid Sri Lankan phone number').required('Phone is required'),
  nicNumber: Yup.string().min(9, 'Enter a valid NIC number').required('NIC number is required'),
  password: Yup.string().min(6, 'Minimum 6 characters').required('Password is required'),
});

export const linkPolicySchema = Yup.object({
  policyNumber: Yup.string().required('Policy number is required'),
  vehicleRegNo: Yup.string().required('Vehicle registration number is required'),
  nicNumber: Yup.string().required('NIC number is required'),
});

export const policySchema = Yup.object({
  policyNumber: Yup.string().required('Policy number is required'),
  holderName: Yup.string().required('Holder name is required'),
  holderNic: Yup.string().required('Holder NIC is required'),
  vehicleRegNo: Yup.string().required('Vehicle registration is required'),
  vehicleType: Yup.string().required('Vehicle type is required'),
  vehicleMake: Yup.string().required('Make is required'),
  vehicleModel: Yup.string().required('Model is required'),
  vehicleYear: Yup.number().min(1950).max(2035).required('Year is required'),
  coverType: Yup.string().required('Cover type is required'),
  coverAmount: Yup.number().positive('Must be positive').required('Cover amount is required'),
  excessAmount: Yup.number().min(0, 'Cannot be negative').required('Excess is required'),
  startDate: Yup.string().required('Start date is required'),
  endDate: Yup.string().required('End date is required'),
});

export const createClaimSchema = Yup.object({
  policyId: Yup.string().required('Please select a vehicle policy'),
  accidentDate: Yup.string().required('Accident date & time is required'),
  district: Yup.string().required('District is required'),
  locationAddress: Yup.string().min(4, 'Provide a clear address or landmark').required('Location is required'),
  description: Yup.string().min(10, 'Please describe what happened (min 10 chars)').required('Description is required'),
});

export const assessorReportSchema = Yup.object({
  siteVisitTime: Yup.string().required('Site visit time is required'),
  damageSeverity: Yup.string().required('Damage severity is required'),
  damageDescription: Yup.string().min(10, 'Provide detailed findings').required('Damage description is required'),
  estimatedRepairCost: Yup.number().min(0).required('Estimated repair cost is required'),
  recommendation: Yup.string().required('Recommendation is required'),
});

export const submitEstimateSchema = Yup.object({
  estimatedDays: Yup.number().min(1, 'At least 1 day').required('Estimated days is required'),
  lineItems: Yup.array()
    .of(
      Yup.object({
        category: Yup.string().required('Category required'),
        description: Yup.string().required('Description required'),
        quantity: Yup.number().min(1, 'Min 1').required('Qty required'),
        unitPrice: Yup.number().positive('Must be > 0').required('Unit price required'),
      })
    )
    .min(1, 'Add at least one line item'),
});

export const finalBillSchema = Yup.object({
  finalAmount: Yup.number().positive('Must be positive').required('Final amount is required'),
  invoiceUrl: Yup.string().url('Must be a valid URL').required('Invoice document URL is required'),
});

export const flagSuspiciousSchema = Yup.object({
  category: Yup.string().required('Category is required'),
  reason: Yup.string().min(10, 'Explain why this claim looks suspicious').required('Reason is required'),
});

export const paymentSchema = Yup.object({
  recipientType: Yup.string().required('Recipient type is required'),
  recipientName: Yup.string().required('Recipient name is required'),
  paymentMethod: Yup.string().required('Payment method is required'),
  referenceNumber: Yup.string().required('Reference number is required'),
  amount: Yup.number().positive('Must be positive').required('Amount is required'),
});

export const createStaffSchema = Yup.object({
  fullName: Yup.string().required('Full name is required'),
  email: Yup.string().email('Valid email required').required('Email is required'),
  phone: Yup.string().required('Phone is required'),
  password: Yup.string().min(6, 'Min 6 chars').required('Password is required'),
  role: Yup.string().required('Role is required'),
});

export const createGarageSchema = Yup.object({
  name: Yup.string().required('Garage name is required'),
  registrationNo: Yup.string().required('Registration no is required'),
  district: Yup.string().required('District is required'),
  address: Yup.string().required('Address is required'),
  contactPhone: Yup.string().required('Phone is required'),
  email: Yup.string().email('Valid email required').required('Login email is required'),
  password: Yup.string().min(6, 'Min 6 chars').required('Login password is required'),
});

export const approvalRuleSchema = Yup.object({
  ruleName: Yup.string().required('Rule name is required'),
  minAmount: Yup.number().min(0).required('Min amount is required'),
  requiredRole: Yup.string().required('Required role is required'),
  levelOrder: Yup.number().min(1).required('Level order is required'),
});
