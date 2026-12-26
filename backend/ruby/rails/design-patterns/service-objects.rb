class ProcessPaymentService
  Result = Data.define(:payment, :error) do
    def success? = error.nil?
  end

  def initialize(user:, amount:, gateway: PaymentGateway.new)
    @user = user
    @amount = amount
    @gateway = gateway
  end

  def call
    return Result.new(payment: nil, error: :invalid_amount) unless @amount.positive?

    # A cobrança externa fica fora de qualquer transação de banco.
    charge = @gateway.charge(@user, @amount)
    return Result.new(payment: nil, error: :declined) unless charge.ok?

    payment = Payment.create!(user: @user, amount: @amount, charge_id: charge.id)
    Result.new(payment: payment, error: nil)
  end
end

result = ProcessPaymentService.new(user: user, amount: 100).call
result.success? ? result.payment : result.error
