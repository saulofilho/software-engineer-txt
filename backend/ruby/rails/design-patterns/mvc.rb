# app/models/user.rb
class User < ApplicationRecord
  validates :name, presence: true
end

# app/controllers/users_controller.rb
class UsersController < ApplicationController
  def index
    @users = User.order(:name)
  end
end

# app/views/users/index.html.erb
__END__
<% @users.each do |user| %>
  <p><%= user.name %></p>
<% end %>
