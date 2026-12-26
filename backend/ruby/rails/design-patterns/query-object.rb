class UsersWithActiveSubscriptionQuery
  def initialize(relation = User.all)
    @relation = relation
  end

  # Devolve uma Relation, então ainda dá para encadear, paginar e contar.
  def call(since: nil)
    result = @relation.joins(:subscription).where(subscriptions: { active: true }).distinct
    since ? result.where(created_at: since..) : result
  end
end

UsersWithActiveSubscriptionQuery.new.call(since: 1.month.ago).order(:name).limit(20)
