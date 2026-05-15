import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Float "mo:core/Float";

module {
  type OldProduct = {
    id : Nat;
    name : Text;
    pricePerKg : Float;
    category : Text;
    unit : Text;
    createdAt : Int;
  };

  type OldCustomer = {
    id : Nat;
    name : Text;
    phone : Text;
    email : Text;
    createdAt : Int;
  };

  type OldBillItem = {
    productId : Nat;
    productName : Text;
    weightGrams : Nat;
    pricePerKg : Float;
    itemTotal : Float;
  };

  type OldBill = {
    id : Nat;
    customerId : Nat;
    customerName : Text;
    items : [OldBillItem];
    subtotal : Float;
    taxPercent : Float;
    taxAmount : Float;
    grandTotal : Float;
    createdAt : Int;
  };

  type OldActor = {
    nextProductId : Nat;
    nextCustomerId : Nat;
    nextBillId : Nat;
    products : Map.Map<Nat, OldProduct>;
    customers : Map.Map<Nat, OldCustomer>;
    bills : Map.Map<Nat, OldBill>;
  };

  // New types (same as old for this migration)
  type NewProduct = OldProduct;
  type NewCustomer = OldCustomer;
  type NewBillItem = OldBillItem;
  type NewBill = OldBill;

  type NewActor = {
    nextProductId : Nat;
    nextCustomerId : Nat;
    nextBillId : Nat;
    products : Map.Map<Nat, NewProduct>;
    customers : Map.Map<Nat, NewCustomer>;
    bills : Map.Map<Nat, NewBill>;
  };

  public func run(old : OldActor) : NewActor {
    {
      nextProductId = old.nextProductId;
      nextCustomerId = old.nextCustomerId;
      nextBillId = old.nextBillId;
      products = old.products;
      customers = old.customers;
      bills = old.bills;
    };
  };
};
