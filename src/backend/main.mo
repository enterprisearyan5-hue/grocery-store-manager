import Float "mo:core/Float";
import Int "mo:core/Int";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Migration "migration";

(with migration = Migration.run)
actor {
  // Types
  type Product = {
    id : Nat;
    name : Text;
    pricePerKg : Float;
    category : Text;
    unit : Text;
    createdAt : Int;
  };

  type Customer = {
    id : Nat;
    name : Text;
    phone : Text;
    email : Text;
    createdAt : Int;
  };

  type BillItem = {
    productId : Nat;
    productName : Text;
    weightGrams : Nat;
    pricePerKg : Float;
    itemTotal : Float;
  };

  type Bill = {
    id : Nat;
    customerId : Nat;
    customerName : Text;
    items : [BillItem];
    subtotal : Float;
    taxPercent : Float;
    taxAmount : Float;
    grandTotal : Float;
    createdAt : Int;
  };

  // Compare functions
  module Product {
    public func compare(p1 : Product, p2 : Product) : Order.Order {
      Nat.compare(p1.id, p2.id);
    };
  };

  module Customer {
    public func compare(c1 : Customer, c2 : Customer) : Order.Order {
      Nat.compare(c1.id, c2.id);
    };
  };

  module Bill {
    public func compare(b1 : Bill, b2 : Bill) : Order.Order {
      Nat.compare(b1.id, b2.id);
    };
  };

  // Storage
  var nextProductId = 1;
  var nextCustomerId = 1;
  var nextBillId = 1;

  let products = Map.empty<Nat, Product>();
  let customers = Map.empty<Nat, Customer>();
  let bills = Map.empty<Nat, Bill>();

  // Product CRUD
  public shared ({ caller }) func addProduct(name : Text, pricePerKg : Float, category : Text, unit : Text) : async Product {
    let validUnit = validateUnit(unit);
    let product : Product = {
      id = nextProductId;
      name;
      pricePerKg;
      category;
      unit = validUnit;
      createdAt = Time.now();
    };
    products.add(nextProductId, product);
    nextProductId += 1;
    product;
  };

  public shared ({ caller }) func updateProduct(id : Nat, name : Text, pricePerKg : Float, category : Text, unit : Text) : async Product {
    switch (products.get(id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?existing) {
        let validUnit = validateUnit(unit);
        let updated : Product = {
          id;
          name;
          pricePerKg;
          category;
          unit = validUnit;
          createdAt = existing.createdAt;
        };
        products.add(id, updated);
        updated;
      };
    };
  };

  public shared ({ caller }) func deleteProduct(id : Nat) : async () {
    if (not products.containsKey(id)) { Runtime.trap("Product not found") };
    products.remove(id);
  };

  public query ({ caller }) func getProduct(id : Nat) : async Product {
    switch (products.get(id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };
  };

  public query ({ caller }) func getProducts() : async [Product] {
    products.values().toArray().sort();
  };

  // Customer CRUD
  public shared ({ caller }) func addCustomer(name : Text, phone : Text, email : Text) : async Customer {
    let customer : Customer = {
      id = nextCustomerId;
      name;
      phone;
      email;
      createdAt = Time.now();
    };
    customers.add(nextCustomerId, customer);
    nextCustomerId += 1;
    customer;
  };

  public shared ({ caller }) func updateCustomer(id : Nat, name : Text, phone : Text, email : Text) : async Customer {
    switch (customers.get(id)) {
      case (null) { Runtime.trap("Customer not found") };
      case (?existing) {
        let updated : Customer = {
          id;
          name;
          phone;
          email;
          createdAt = existing.createdAt;
        };
        customers.add(id, updated);
        updated;
      };
    };
  };

  public shared ({ caller }) func deleteCustomer(id : Nat) : async () {
    if (not customers.containsKey(id)) { Runtime.trap("Customer not found") };
    customers.remove(id);
  };

  public query ({ caller }) func getCustomer(id : Nat) : async Customer {
    switch (customers.get(id)) {
      case (null) { Runtime.trap("Customer not found") };
      case (?customer) { customer };
    };
  };

  public query ({ caller }) func getCustomers() : async [Customer] {
    customers.values().toArray().sort();
  };

  // Billing
  public shared ({ caller }) func createBill(customerId : Nat, items : [BillItem], taxPercent : Float, billDate : Int) : async Bill {
    let customer = switch (customers.get(customerId)) {
      case (null) { Runtime.trap("Customer not found") };
      case (?c) { c };
    };

    let subtotal = items.foldLeft(0.0, func(acc, item) { acc + item.itemTotal });
    let taxAmount = subtotal * (taxPercent / 100.0);
    let grandTotal = subtotal + taxAmount;

    let bill : Bill = {
      id = nextBillId;
      customerId;
      customerName = customer.name;
      items;
      subtotal;
      taxPercent;
      taxAmount;
      grandTotal;
      createdAt = billDate;
    };
    bills.add(nextBillId, bill);
    nextBillId += 1;
    bill;
  };

  public query ({ caller }) func getBill(id : Nat) : async Bill {
    switch (bills.get(id)) {
      case (null) { Runtime.trap("Bill not found") };
      case (?bill) { bill };
    };
  };

  public query ({ caller }) func getBills() : async [Bill] {
    bills.values().toArray().sort();
  };

  // Helper function to validate unit input
  func validateUnit(unit : Text) : Text {
    let lowerUnit = toLower(unit);
    if ("kg" == lowerUnit or "l" == lowerUnit or "piece" == lowerUnit or "packet" == lowerUnit) {
      lowerUnit;
    } else {
      Runtime.trap("Invalid unit. Must be kg, L, piece, or packet.");
    };
  };

  // Helper function to convert text to lowercase
  func toLower(text : Text) : Text {
    text.map(
      func(c) {
        if (c >= 'A' and c <= 'Z') {
          Char.fromNat32(c.toNat32() + 32);
        } else {
          c;
        };
      }
    );
  };
};
