import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Float "mo:core/Float";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import MixinAuthorization "authorization/MixinAuthorization";
import OutCall "http-outcalls/outcall";
import AccessControl "authorization/access-control";

actor {
  type Transaction = {
    id : Nat;
    transactionType : { #income; #expense };
    amount : Float;
    category : Text;
    description : Text;
    date : Text;
  };

  module Transaction {
    public func compare(t1 : Transaction, t2 : Transaction) : Order.Order {
      Nat.compare(t1.id, t2.id);
    };
  };

  type BudgetGoal = { category : Text; limitAmount : Float };

  module BudgetGoal {
    public func compare(g1 : BudgetGoal, g2 : BudgetGoal) : Order.Order {
      Text.compare(g1.category, g2.category);
    };
  };

  type SummaryStats = { totalIncome : Float; totalExpenses : Float; netBalance : Float };

  type UserData = {
    transactions : Map.Map<Nat, Transaction>;
    budgetGoals : Map.Map<Text, BudgetGoal>;
  };

  module UserData {
    public func empty() : UserData {
      { transactions = Map.empty<Nat, Transaction>(); budgetGoals = Map.empty<Text, BudgetGoal>() };
    };
  };

  let data = Map.empty<Principal, UserData>();
  var nextTransactionId = 1;

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Auto-register caller as a user if they are not yet registered
  func ensureUserRole(caller : Principal) {
    if (caller.isAnonymous()) { Runtime.trap("Anonymous callers not allowed") };
    switch (accessControlState.userRoles.get(caller)) {
      case (null) { accessControlState.userRoles.add(caller, #user) };
      case (?_) {};
    };
  };

  func getUserData(caller : Principal) : UserData {
    switch (data.get(caller)) {
      case (null) { UserData.empty() };
      case (?ud) { ud };
    };
  };

  func updateUserData(caller : Principal, ud : UserData) {
    data.add(caller, ud);
  };

  public shared ({ caller }) func addTransaction(transaction : Transaction) : async Nat {
    ensureUserRole(caller);
    let id = nextTransactionId;
    nextTransactionId += 1;
    let newTx : Transaction = { transaction with id; date = transaction.date };
    let ud = getUserData(caller);
    let txs = ud.transactions.clone();
    txs.add(id, newTx);
    updateUserData(caller, { ud with transactions = txs });
    id;
  };

  public shared ({ caller }) func deleteTransaction(transactionId : Nat) : async () {
    ensureUserRole(caller);
    let ud = getUserData(caller);
    if (not ud.transactions.containsKey(transactionId)) { Runtime.trap("Transaction not found") };
    let txs = ud.transactions.clone();
    txs.remove(transactionId);
    updateUserData(caller, { ud with transactions = txs });
  };

  public query ({ caller }) func getAllTransactions() : async [Transaction] {
    switch (accessControlState.userRoles.get(caller)) {
      case (null) { return [] };
      case (?_) {};
    };
    getUserData(caller).transactions.values().toArray().sort();
  };

  public query ({ caller }) func getTransaction(transactionId : Nat) : async Transaction {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    switch (getUserData(caller).transactions.get(transactionId)) {
      case (null) { Runtime.trap("Transaction not found") };
      case (?t) { t };
    };
  };

  public shared ({ caller }) func setBudgetGoal(category : Text, limitAmount : Float) : async () {
    ensureUserRole(caller);
    let ud = getUserData(caller);
    let goals = ud.budgetGoals.clone();
    goals.add(category, { category; limitAmount });
    updateUserData(caller, { ud with budgetGoals = goals });
  };

  public shared ({ caller }) func deleteBudgetGoal(category : Text) : async () {
    ensureUserRole(caller);
    let ud = getUserData(caller);
    if (not ud.budgetGoals.containsKey(category)) { Runtime.trap("Budget goal not found") };
    let goals = ud.budgetGoals.clone();
    goals.remove(category);
    updateUserData(caller, { ud with budgetGoals = goals });
  };

  public query ({ caller }) func getAllBudgetGoals() : async [BudgetGoal] {
    switch (accessControlState.userRoles.get(caller)) {
      case (null) { return [] };
      case (?_) {};
    };
    getUserData(caller).budgetGoals.values().toArray().sort();
  };

  public query ({ caller }) func getSummaryStats() : async SummaryStats {
    switch (accessControlState.userRoles.get(caller)) {
      case (null) { return { totalIncome = 0.0; totalExpenses = 0.0; netBalance = 0.0 } };
      case (?_) {};
    };
    let ud = getUserData(caller);
    let totalIncome = ud.transactions.values().filter(func(t) { t.transactionType == #income }).foldLeft(0.0, func(acc, t) { acc + t.amount });
    let totalExpenses = ud.transactions.values().filter(func(t) { t.transactionType == #expense }).foldLeft(0.0, func(acc, t) { acc + t.amount });
    { totalIncome; totalExpenses; netBalance = totalIncome + totalExpenses };
  };

  public query ({ caller }) func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func getAIInsights(prompt : Text) : async Text {
    ensureUserRole(caller);
    let requestBody = "{ \"model\": \"gpt-4o\", \"messages\": [{ \"role\": \"system\", \"content\": \"You are a helpful budgeting assistant.\" }, { \"role\": \"user\", \"content\": \"" # prompt # "\" }] }";
    await OutCall.httpPostRequest("https://api.openai.com/v1/chat/completions", [ { name = "Authorization"; value = "Bearer $OPEN_AI_API_KEY" }, { name = "Content-Type"; value = "application/json" } ], requestBody, transform);
  };

  public query ({ caller }) func getAllUserIds() : async [Principal] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can get all user IDs");
    };
    data.keys().toArray().sort();
  };

  public query ({ caller }) func filterTransactionsByCategory(category : Text) : async [Transaction] {
    switch (accessControlState.userRoles.get(caller)) {
      case (null) { return [] };
      case (?_) {};
    };
    let ud = getUserData(caller);
    let filtered = List.empty<Transaction>();
    filtered.addAll(ud.transactions.values().filter(func(t) { t.category == category }));
    filtered.toArray().sort();
  };
};
