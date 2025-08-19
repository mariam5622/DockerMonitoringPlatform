package com.Backend.demo.repository;


import com.Backend.demo.model.User;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends MongoRepository<User, ObjectId> {
    Optional<User> findUserById(ObjectId id);
    User findByEmail(String email);
    User findByConfirmationToken(String token);
    Optional<User> findByPhone(String phone);

}


