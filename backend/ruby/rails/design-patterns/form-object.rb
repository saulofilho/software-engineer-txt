class UserRegistrationForm
  include ActiveModel::Model
  include ActiveModel::Attributes

  attribute :name, :string
  attribute :email, :string
  attribute :password, :string
  attribute :company_name, :string

  validates :name, :company_name, presence: true
  validates :email, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :password, length: { minimum: 12 }

  # Uma tela, duas tabelas: ou grava as duas, ou nenhuma.
  def save
    return false unless valid?

    ActiveRecord::Base.transaction do
      company = Company.create!(name: company_name)
      company.users.create!(name: name, email: email, password: password)
    end
    true
  rescue ActiveRecord::RecordInvalid => e
    errors.merge!(e.record.errors)
    false
  end
end

form = UserRegistrationForm.new(params.expect(user: %i[name email password company_name]))
form.save ? redirect_to(root_path) : render(:new, status: :unprocessable_content)
