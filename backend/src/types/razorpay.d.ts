declare module 'razorpay' {
  interface RazorpayOptions {
    key_id: string;
    key_secret: string;
  }

  interface OrderCreateOptions {
    amount: number;
    currency: string;
    receipt?: string;
  }

  interface Order {
    id: string;
    amount: number;
    currency: string;
    receipt: string;
    status: string;
  }

  interface Orders {
    create(options: OrderCreateOptions): Promise<Order>;
  }

  class Razorpay {
    constructor(options: RazorpayOptions);
    orders: Orders;
  }

  export default Razorpay;
}
